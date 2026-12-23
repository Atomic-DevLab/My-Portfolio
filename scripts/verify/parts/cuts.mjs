// The cuts between pages (D29, D31, D37), from the click to the new page
// at rest. Their times come from the choreography.
import {
  cut as choreography,
  cutTotal,
} from "../../../src/lib/choreography.ts";
import { BASE, errors, MARGIN, reduceMotion, resize } from "../common.mjs";

const nav = (href) => `nav[aria-label="Main"] a[href="${href}"]`;

/** Records what the next cut does: the overlay's states, with the path and
 *  what the box says at each, and every fade of a whole page. */
const RECORD = `(() => {
  window.__cut = { marks: [], fades: [], clickAt: null };
  performance.clearMarks();
  if (window.__recording) return;
  window.__recording = true;
  addEventListener("click", () => {
    if (window.__cut.clickAt === null) window.__cut.clickAt = performance.now();
  }, true);
  const overlay = document.querySelector(".cut");
  new MutationObserver(() => {
    window.__cut.marks.push({
      t: performance.now(),
      cut: overlay.dataset.cut ?? null,
      state: overlay.dataset.cutState ?? null,
      title: overlay.querySelector(".cut-title")?.textContent ?? null,
      tag: overlay.querySelector(".cut-tag")?.textContent ?? null,
      path: location.pathname,
    });
  }).observe(overlay, { attributes: true, attributeFilter: ["data-cut", "data-cut-state"] });
  const animate = Element.prototype.animate;
  Element.prototype.animate = function (frames, options) {
    if (this.matches("[data-scene-page]"))
      window.__cut.fades.push({ path: location.pathname, moves: JSON.stringify(frames).includes("transform") });
    return animate.call(this, frames, options);
  };
})()`;

export async function cuts({ check, open }) {
  const page = await open();
  const taken = errors(page);
  await resize(page, { width: 1440, height: 900, scale: 1.25 });
  await page.goto(BASE + "/", 1500);

  /** The recorded cut, in ms from the click. */
  const recorded = async () => {
    const { marks, fades, clickAt, times } = await page.eval(`({
      ...window.__cut,
      times: Object.fromEntries(performance.getEntriesByType("mark").map((m) => [m.name, m.startTime])),
    })`);
    const from = (t) => (t == null ? null : Math.round(t - clickAt));
    const cover = marks.find((mark) => mark.state === "cover");
    const reveal = marks.find((mark) => mark.state === "reveal");
    const done = marks.find((mark, index) => index > 0 && mark.cut === null);
    return {
      kind: cover?.cut ?? null,
      coverPath: cover?.path ?? null,
      revealPath: reveal?.path ?? null,
      title: reveal?.title ?? null,
      tag: reveal?.tag ?? null,
      push: from(times["cut-push"]),
      ready: from(times["cut-ready"]),
      total: from(done?.t),
      fades,
    };
  };
  const settled = () =>
    page.eval(`(() => {
      const root = [...document.querySelectorAll("[data-scene-page]")].find((el) => el.checkVisibility());
      return {
        path: location.pathname,
        shown: getComputedStyle(root).opacity === "1" && getComputedStyle(root.querySelector("h1")).opacity === "1",
        // Nothing of the cut is left behind.
        left: [document.querySelector(".cut").dataset.cut, document.documentElement.dataset.scene].filter(Boolean).join(" "),
      };
    })()`);
  const clean = ({ shown, left }) => shown && left === "";
  const first = () => page.eval(`sessionStorage.removeItem("scenes")`);

  await page.eval(RECORD);
  await page.click(nav("/work"));
  await page.wait(cutTotal("full") + MARGIN);
  let cut = await recorded();
  check(
    `a link plays the full cut on a first visit: the destination's box, then its page, done under ${cutTotal("full") + MARGIN} ms`,
    cut.kind === "full" &&
      cut.title === "Work" &&
      cut.coverPath === "/" &&
      cut.revealPath === "/work" &&
      cut.total !== null &&
      cut.total < cutTotal("full") + MARGIN,
    JSON.stringify(cut),
  );
  check(
    "the pages swap only once the box has booted and the screen is still",
    cut.push >= choreography.full.push - 40 && cut.ready > cut.push,
    `asked for at ${cut.push} ms, in at ${cut.ready} ms; the box is up at ${choreography.full.push} ms`,
  );
  let now = await settled();
  check(
    "the full cut ends on its page, with nothing left behind",
    now.path === "/work" && clean(now),
    JSON.stringify(now),
  );

  await page.eval(RECORD);
  await page.click('main a[href="/work/nexus"]');
  await page.wait(cutTotal("full") + MARGIN);
  const landed = await page.eval(
    `({ y: scrollY, focus: document.activeElement?.id, path: location.pathname })`,
  );
  check(
    "a file opens its case study at the top, focus on <main>",
    landed.path === "/work/nexus" && landed.y === 0 && landed.focus === "main",
    JSON.stringify(landed),
  );

  await page.eval("history.back()");
  await page.wait(1500);
  const back = await settled();
  await page.eval("history.forward()");
  await page.wait(1500);
  const forward = await settled();
  check(
    "back and forward work and leave the page visible",
    back.path === "/work" &&
      forward.path === "/work/nexus" &&
      clean(back) &&
      clean(forward),
    JSON.stringify({ back, forward }),
  );

  await page.click(nav("/about"));
  await page.wait(cutTotal("full") + MARGIN);
  await page.eval(RECORD);
  await page.click(nav("/work"));
  await page.wait(cutTotal("short") + MARGIN);
  cut = await recorded();
  now = await settled();
  check(
    `a repeat visit plays the short cut, tagged with the destination, done under ${cutTotal("short") + MARGIN} ms`,
    cut.kind === "short" &&
      cut.tag?.includes("Work") &&
      cut.revealPath === "/work" &&
      cut.total !== null &&
      cut.total < cutTotal("short") + MARGIN,
    JSON.stringify(cut),
  );
  check("the short cut leaves nothing behind", clean(now), JSON.stringify(now));

  await page.eval(RECORD);
  await first();
  await page.click(nav("/contact"));
  await page.wait(120);
  await page.press("Tab");
  await page.wait(400);
  cut = await recorded();
  now = await settled();
  check(
    "any key fast-forwards a cut: the page is there at once",
    cut.kind === "full" &&
      cut.total !== null &&
      cut.total < 500 &&
      now.path === "/contact" &&
      clean(now),
    JSON.stringify({ kind: cut.kind, total: cut.total, ...now }),
  );

  await first();
  await page.click(nav("/about"));
  await page.wait(300);
  await page.click(nav("/work"));
  await page.wait(cutTotal("full") + MARGIN);
  now = await settled();
  check(
    "a click mid-cut goes to the new destination",
    now.path === "/work" && clean(now),
    JSON.stringify(now),
  );

  await page.send("Target.setDiscoverTargets", { discover: true });
  // The site's own tabs only: headless Edge keeps internal pages of its
  // own (edge://sync-confirmation-dialog/), which come and go.
  const tabs = async () =>
    (await page.send("Target.getTargets")).targetInfos.filter(
      (target) => target.type === "page" && target.url.startsWith(BASE),
    ).length;
  const before = await tabs();
  await page.click(nav("/about"), 2);
  await page.wait(1000);
  const opened = (await tabs()) - before;
  now = await settled();
  check(
    "Ctrl-click opens a new tab and stays",
    opened === 1 && now.path === "/work" && clean(now),
    JSON.stringify({ opened, ...now }),
  );

  // The new tab can leave this one in the background: bring it back.
  await page.send("Page.bringToFront");
  await reduceMotion(page);
  await page.eval(RECORD);
  await page.click(nav("/contact"));
  await page.wait(900);
  cut = await recorded();
  now = await settled();
  check(
    "reduced motion: no cut, the new page fades in without moving",
    cut.kind === null &&
      cut.fades.length === 1 &&
      cut.fades[0].path === "/contact" &&
      !cut.fades[0].moves &&
      now.path === "/contact" &&
      clean(now),
    JSON.stringify({ kind: cut.kind, fades: cut.fades, ...now }),
  );
  const problems = taken();
  check(
    "no errors through all of it",
    problems.length === 0,
    problems.join(" | "),
  );
}
