// Drives a headless Chromium browser (Edge or Chrome) through the Chrome
// DevTools Protocol: real viewports and display scales, key presses, page
// queries and screenshots. No packages: Node's built-in fetch and WebSocket.
// Set BROWSER_PATH to use a browser this script does not find by itself.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const CANDIDATES = [
  process.env.BROWSER_PATH,
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];

const KEYS = {
  Tab: { code: "Tab", keyCode: 9 },
  Enter: { code: "Enter", keyCode: 13, text: "\r" },
  Escape: { code: "Escape", keyCode: 27 },
};

/**
 * Ends the browser and every process it started, then removes its profile.
 * Killing only the spawned process is not enough: Edge's child processes
 * outlive it, keep running in the background and hold the profile, which
 * filled a disk with 10 GB of leftover profiles (2026-12-08). So: ask the
 * browser to close itself, then end the whole process tree if it has not,
 * then retry the delete while files are still being released.
 */
async function shutdown(proc, port, profile) {
  const exited = new Promise((resolve) => proc.once("exit", resolve));
  try {
    const version = await (
      await fetch(`http://127.0.0.1:${port}/json/version`)
    ).json();
    const ws = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
    });
    ws.send(JSON.stringify({ id: 1, method: "Browser.close" }));
  } catch {
    // The browser is already gone.
  }
  await Promise.race([exited, delay(3000)]);
  if (proc.exitCode === null && proc.signalCode === null) {
    if (process.platform === "win32") {
      spawnSync("taskkill", ["/pid", String(proc.pid), "/T", "/F"], {
        stdio: "ignore",
      });
    } else {
      proc.kill("SIGKILL");
    }
  }
  for (let attempt = 0; attempt < 10; attempt++) {
    try {
      rmSync(profile, { recursive: true, force: true });
      return;
    } catch {
      await delay(300);
    }
  }
}

/**
 * `intro: false` (the default) marks the once-per-session intro as already
 * seen in every page this browser opens, so checks and screenshots see the
 * page itself. Pass `intro: true` to test the intro.
 * `gpu: true` renders on the GPU, as a visitor's browser does: use it to
 * judge smoothness. The default (software) keeps screenshots identical
 * from machine to machine.
 * `args`: more of the browser's own switches.
 */
export async function launch({ intro = false, gpu = false, args = [] } = {}) {
  const browser = CANDIDATES.find((path) => path && existsSync(path));
  if (!browser) throw new Error("No Chromium browser found. Set BROWSER_PATH.");

  const profile = mkdtempSync(join(tmpdir(), "verify-"));
  const proc = spawn(
    browser,
    [
      "--headless=new",
      ...(gpu
        ? ["--enable-gpu-rasterization", "--ignore-gpu-blocklist"]
        : ["--disable-gpu"]),
      "--no-first-run",
      "--no-default-browser-check",
      "--hide-scrollbars",
      // A fresh Edge profile downloads components, its on-device AI model
      // among them: about 840 MB per throwaway profile, which filled the
      // disk on 2026-12-10. Measured with these flags: 19 MB.
      "--disable-component-update",
      "--disable-background-networking",
      "--disable-sync",
      "--disable-features=OptimizationGuideModelDownloading,OptimizationHintsFetching,OptimizationTargetPrediction,OptimizationHints,OnDeviceModelBackgroundDownload",
      // Any free one: several browsers run at once.
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      ...args,
      "about:blank",
    ],
    { stdio: "ignore" },
  );

  let port;
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    try {
      // The browser writes down which port it took.
      const file = readFileSync(join(profile, "DevToolsActivePort"), "utf8");
      port = Number(file.split("\n")[0]);
      const list = await (
        await fetch(`http://127.0.0.1:${port}/json/list`)
      ).json();
      target = list.find((entry) => entry.type === "page");
    } catch {
      // The browser is still starting.
    }
    if (!target) await delay(200);
  }
  if (!target) throw new Error("The browser did not start.");

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let nextId = 0;
  const pending = new Map();
  const listeners = new Set();
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const call = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) call.reject(new Error(message.error.message));
      else call.resolve(message.result);
    } else {
      for (const listener of listeners) listener(message);
    }
  };
  ws.onclose = () => {
    for (const call of pending.values())
      call.reject(new Error("The browser has gone."));
    pending.clear();
  };
  /** `sessionId` speaks to one of the page's workers instead of the page. */
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params, sessionId }));
    });
  const once = (method) =>
    new Promise((resolve) => {
      const listener = (message) => {
        if (message.method === method) {
          listeners.delete(listener);
          resolve(message.params);
        }
      };
      listeners.add(listener);
    });

  /** Calls `listener` with each `method` event; returns a stop function. */
  const on = (method, listener) => {
    const wrapped = (message) => {
      if (message.method === method) listener(message.params);
    };
    listeners.add(wrapped);
    return () => listeners.delete(wrapped);
  };

  await send("Page.enable");
  await send("Runtime.enable");
  if (!intro) {
    await send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try{sessionStorage.setItem("intro","1")}catch(e){}`,
    });
  }

  const page = {
    send,
    on,
    /** `scale` is the device pixel ratio: 1.25 is Windows at 125%. */
    async viewport(width, height, { mobile = false, scale = 1 } = {}) {
      await send("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        deviceScaleFactor: scale,
        mobile,
      });
    },
    async goto(url, settle = 700) {
      const loaded = once("Page.loadEventFired");
      await send("Page.navigate", { url });
      await loaded;
      await delay(settle);
    },
    async eval(expression) {
      const result = await send("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      if (result.exceptionDetails) {
        throw new Error(
          result.exceptionDetails.exception?.description ??
            result.exceptionDetails.text,
        );
      }
      return result.result.value;
    },
    wait(ms) {
      return delay(ms);
    },
    /** Runs `source` in every worker the page starts, before its own code. */
    async inWorkers(source) {
      on("Target.attachedToTarget", async ({ sessionId, targetInfo }) => {
        try {
          if (targetInfo.type === "worker")
            await send("Runtime.evaluate", { expression: source }, sessionId);
          await send("Runtime.runIfWaitingForDebugger", {}, sessionId);
        } catch {
          // The page left, and its worker with it.
        }
      });
      await send("Target.setAutoAttach", {
        autoAttach: true,
        waitForDebuggerOnStart: true,
        flatten: true,
      });
    },
    async press(name, { shift = false } = {}) {
      const key = KEYS[name];
      const base = {
        key: name,
        modifiers: shift ? 8 : 0,
        code: key.code,
        windowsVirtualKeyCode: key.keyCode,
      };
      await send("Input.dispatchKeyEvent", {
        type: "keyDown",
        ...base,
        ...(key.text ? { text: key.text } : {}),
      });
      await send("Input.dispatchKeyEvent", { type: "keyUp", ...base });
      await delay(120);
    },
    /**
     * A real mouse click (move, press, release) at a point in the viewport.
     * `modifiers`: 2 is Ctrl, 4 is Cmd (Meta), 8 is Shift.
     */
    async clickAt(x, y, modifiers = 0) {
      for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
        await send("Input.dispatchMouseEvent", {
          type,
          x,
          y,
          modifiers,
          button: type === "mouseMoved" ? "none" : "left",
          buttons: type === "mousePressed" ? 1 : 0,
          clickCount: 1,
        });
      }
    },
    /** Types into the focused field the way a keyboard does (input events). */
    async type(text) {
      await send("Input.insertText", { text });
    },
    /** Scrolls the first match for `selector` into view and clicks it. */
    async click(selector, modifiers = 0) {
      const point = await page.eval(`(async () => {
        const el = document.querySelector(${JSON.stringify(selector)});
        const before = el.getBoundingClientRect();
        if (before.top < 0 || before.bottom > innerHeight) {
          el.scrollIntoView({ block: "center" });
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        }
        const r = el.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 40) };
      })()`);
      await page.clickAt(point.x, point.y, modifiers);
    },
    /** A short description of the focused element. */
    focused() {
      return page.eval(`(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return "body";
        const name = (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 40);
        return el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (name ? ' "' + name + '"' : "");
      })()`);
    },
    async screenshot(clip) {
      const params = { format: "png" };
      if (clip) params.clip = { ...clip, scale: 1 };
      const { data } = await send("Page.captureScreenshot", params);
      return Buffer.from(data, "base64");
    },
    async close() {
      try {
        ws.close();
      } catch {
        // Already closed.
      }
      await shutdown(proc, port, profile);
    },
  };
  return page;
}
