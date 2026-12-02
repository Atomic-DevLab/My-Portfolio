// Drives a headless Chromium browser (Edge or Chrome) through the Chrome
// DevTools Protocol: real viewports and display scales, key presses, page
// queries and screenshots. No packages: Node's built-in fetch and WebSocket.
// Set BROWSER_PATH to use a browser this script does not find by itself.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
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

export async function launch() {
  const browser = CANDIDATES.find((path) => path && existsSync(path));
  if (!browser) throw new Error("No Chromium browser found. Set BROWSER_PATH.");

  const profile = mkdtempSync(join(tmpdir(), "verify-"));
  const port = 9300 + Math.floor(Math.random() * 400);
  const proc = spawn(
    browser,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--hide-scrollbars",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );

  let target;
  for (let i = 0; i < 60 && !target; i++) {
    try {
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
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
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

  await send("Page.enable");
  await send("Runtime.enable");

  const page = {
    send,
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
    async press(name) {
      const key = KEYS[name];
      const base = {
        key: name,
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
      proc.kill();
      await delay(400);
      try {
        rmSync(profile, { recursive: true, force: true });
      } catch {
        // The browser may still hold a file for a moment; the OS cleans up.
      }
    },
  };
  return page;
}
