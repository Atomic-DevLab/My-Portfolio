// Content first, blocks that come in on scroll, and reduced motion.
import { BASE, LAYOUTS, reduceMotion, resize } from "../common.mjs";

/** Down the page in half screens, then a pause for the last blocks. */
const SCROLL = `(async () => {
  for (let y = 0; y <= document.documentElement.scrollHeight; y += innerHeight / 2) {
    scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 120));
  }
  await new Promise((r) => setTimeout(r, 1200));
})()`;

export async function motion({ check, open }) {
  const page = await open();
  await resize(page, LAYOUTS[1536]);
  for (const route of ["/", "/work", "/work/project-talos", "/about"]) {
    await page.goto(BASE + route, 300);
    // Content first: nothing in view at load is hidden.
    const hidden =
      await page.eval(`[...document.querySelectorAll("[data-reveal]")]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; })
      .filter((el) => getComputedStyle(el).opacity !== "1").length`);
    check(
      `content first: nothing in view hidden at load ${route}`,
      hidden === 0,
      `${hidden}`,
    );
    await page.eval(`window.__cls = 0; new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__cls += entry.value;
    }).observe({ type: "layout-shift", buffered: true })`);
    await page.eval(SCROLL);
    const after = await page.eval(`({
      unrevealed: [...document.querySelectorAll("[data-reveal]")].filter((el) => getComputedStyle(el).opacity !== "1").length,
      cls: Math.round(window.__cls * 1000) / 1000,
    })`);
    check(
      `every block revealed after scrolling ${route}`,
      after.unrevealed === 0,
      `${after.unrevealed} hidden`,
    );
    check(
      `layout shift under 0.1 ${route}`,
      after.cls < 0.1,
      `CLS ${after.cls}`,
    );
  }

  // The toggle persists, survives a reload and switches CSS motion off too.
  const toggle = `document.querySelector("footer button[aria-pressed]")`;
  await page.goto(BASE + "/", 500);
  await page.eval(`${toggle}.click()`);
  await page.wait(200);
  const toggled = await page.eval(`({
    attr: document.documentElement.dataset.motion,
    pressed: ${toggle}.getAttribute("aria-pressed"),
    stored: localStorage.getItem("motion"),
  })`);
  check(
    "toggle marks <html> and saves the choice",
    toggled.attr === "reduced" &&
      toggled.pressed === "true" &&
      toggled.stored === "reduced",
    JSON.stringify(toggled),
  );
  await page.goto(BASE + "/work", 500);
  const persisted = await page.eval(`({
    attr: document.documentElement.dataset.motion,
    transition: getComputedStyle(document.querySelector('nav[aria-label="Main"] a')).transitionDuration,
  })`);
  check(
    "choice survives a reload, CSS transitions off",
    persisted.attr === "reduced" && persisted.transition === "0s",
    JSON.stringify(persisted),
  );
  await page.eval(`${toggle}.click()`);
  await page.wait(200);
  check(
    "toggle turns full motion back on",
    (await page.eval("document.documentElement.dataset.motion ?? 'full'")) ===
      "full",
  );

  // With the operating system asking for reduced motion: blocks do not
  // move, and nothing on the page keeps running.
  await reduceMotion(page);
  await page.goto(BASE + "/about", 400);
  const moved = await page.eval(`(async () => {
    const last = [...document.querySelectorAll("[data-reveal]")].at(-1);
    last.scrollIntoView({ block: "center" });
    await new Promise((r) => setTimeout(r, 120));
    return getComputedStyle(last).transform;
  })()`);
  check(
    "reduced motion: reveals fade without moving",
    moved === "none" || moved === "matrix(1, 0, 0, 1, 0, 0)",
    moved,
  );
  for (const route of ["/", "/work", "/about", "/contact", "/work/nexus"]) {
    // The page fades in, and its still pictures give way to the space.
    await page.goto(BASE + route, 1200);
    let running = [];
    for (let i = 0; i < 30; i++) {
      running = await page.eval(
        `document.getAnimations().filter((a) => a.playState === "running").map((a) => a.animationName ?? a.transitionProperty ?? "script")`,
      );
      if (running.length === 0) break;
      await page.wait(100);
    }
    check(
      `reduced motion: nothing runs at rest ${route}`,
      running.length === 0,
      running.join(", "),
    );
  }
}
