// The space behind the pages (D37): it starts on every page and takes the
// place of the stills, and where it cannot run the stills stay.
import { createRequire } from "node:module";
import { cutTotal } from "../../../src/lib/choreography.ts";
import {
  BASE,
  errors,
  LAYOUTS,
  MARGIN,
  reduceMotion,
  resize,
} from "../common.mjs";

const sharp = createRequire(import.meta.url)("sharp");

const PAGES = [
  "/",
  "/work",
  "/about",
  "/contact",
  "/work/nexus",
  "/work/the-dossier",
  "/work/project-talos",
  "/nope",
];

/** The page's own part of the space, clear of its words. */
const SLOT = `(() => {
  const { left, top, right, bottom } = document.querySelector("[data-space-slot]").getBoundingClientRect();
  const x = Math.max(left, innerWidth * 0.4);
  return { x, y: Math.max(top, 80), width: Math.min(right, innerWidth) - x, height: Math.min(bottom, innerHeight) - Math.max(top, 80) };
})()`;

const STATE = `({
  on: document.documentElement.dataset.space === "on",
  canvas: document.querySelectorAll(".space canvas").length,
  // What stands in for it: how much of the page's still pictures shows.
  stills: Math.max(...[...document.querySelectorAll("[data-space-flat], [data-space-still]")].filter((el) => el.checkVisibility()).map((el) => +getComputedStyle(el).opacity)),
})`;

/** Where the space cannot run, or is not wanted. */
export async function stills({ check, open }) {
  const old = await open();
  await old.inWorkers("OffscreenCanvas.prototype.getContext = () => null;");
  await without(old, check, "without WebGL");
  const saver = await open();
  await saver.send("Page.addScriptToEvaluateOnNewDocument", {
    source: `Object.defineProperty(NetworkInformation.prototype, "saveData", { get: () => true });`,
  });
  await without(saver, check, "with data saving on");
}

/** How light the brightest fiftieth of the slot is, 0 to 255. */
async function light(page) {
  const { data } = await sharp(await page.screenshot(await page.eval(SLOT)))
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return data.sort()[Math.floor(data.length * 0.98)];
}

/** Everywhere else. */
export async function space({ check, open }) {
  const page = await open();
  await resize(page, LAYOUTS[1536]);
  for (const route of PAGES) {
    await page.goto(BASE + route, 0);
    let took = 0;
    while (took < 6000 && !(await page.eval(STATE)).on) {
      await page.wait(100);
      took += 100;
    }
    // The stills dissolve over it.
    await page.wait(1600);
    const now = await page.eval(STATE);
    const bright = await light(page);
    check(
      `the space takes over from the stills ${route}`,
      now.on && now.canvas === 1 && now.stills === 0 && bright > 60,
      `on after ${took} ms, light ${bright}, stills at ${now.stills}`,
    );
  }

  // Reduced motion: the same picture, but nothing in it moves.
  await reduceMotion(page);
  await page.goto(BASE + "/", 4000);
  const slot = await page.eval(SLOT);
  const one = await page.screenshot(slot);
  await page.wait(700);
  check(
    "reduced motion: the space stands still",
    (await page.eval(STATE)).on && one.equals(await page.screenshot(slot)),
  );
}

async function without(page, check, how) {
  const taken = errors(page);
  await resize(page, LAYOUTS[1536]);
  const dark = [];
  for (const route of ["/", "/work", "/about", "/work/nexus", "/nope"]) {
    await page.goto(BASE + route, 1600);
    const now = await page.eval(STATE);
    if (now.on || now.stills !== 1 || (await light(page)) < 40)
      dark.push(`${route} ${JSON.stringify(now)}`);
  }
  check(
    `${how} every page keeps its still pictures`,
    dark.length === 0,
    dark.join(" | "),
  );
  await page.goto(BASE + "/", 1200);
  await page.click('nav[aria-label="Main"] a[href="/about"]');
  await page.wait(cutTotal("full") + MARGIN);
  const after = await page.eval(
    `({ path: location.pathname, left: document.querySelector(".cut").dataset.cut ?? null })`,
  );
  const problems = taken();
  check(
    `${how} a cut still leads to its page, with no errors`,
    after.path === "/about" && after.left === null && problems.length === 0,
    JSON.stringify({ ...after, problems }),
  );
}
