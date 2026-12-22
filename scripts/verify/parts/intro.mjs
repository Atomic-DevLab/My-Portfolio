// The intro (D29 to D31, over the living space since D37), in a browser
// that has not seen it.
import {
  intro as choreography,
  introSpace,
} from "../../../src/lib/choreography.ts";
import { BASE, MARGIN, reduceMotion, resize } from "../common.mjs";

const STATE = `({
  state: document.documentElement.dataset.intro ?? null,
  space: "introSpace" in document.documentElement.dataset,
  shown: document.querySelector(".intro") ? getComputedStyle(document.querySelector(".intro")).display !== "none" : false,
  mark: document.querySelector("[data-brand-mark]") ? getComputedStyle(document.querySelector("[data-brand-mark]")).visibility : "loading",
  t: Math.round(performance.now()),
})`;

export async function intro({ check, open }) {
  const page = await open({ intro: true });
  await resize(page, { width: 1440, height: 900, scale: 1.25 });
  /** Which states it passes through, and when. */
  const watch = async () => {
    const seen = [];
    let space = false;
    for (let i = 0; i < 220; i++) {
      const now = await page.eval(STATE);
      space ||= now.space;
      if (seen.at(-1)?.state !== now.state) seen.push(now);
      if (now.state === null && seen.length > 1) break;
      await page.wait(40);
    }
    return { seen, space };
  };
  const again = () => page.eval(`sessionStorage.removeItem("intro")`);
  const start = async (path) => {
    await page.send("Page.navigate", { url: BASE + path });
    await page.wait(60);
  };

  await start("/");
  const { seen, space } = await watch();
  const playing = seen.find((step) => step.state === "play");
  const ended = seen.at(-1);
  check(
    "the intro plays on a session's first page",
    Boolean(playing?.shown) && playing.mark === "hidden",
    JSON.stringify(seen),
  );
  check("the intro opens into the space, which is ready in time", space);
  // Its own clock ends it.
  const total = space ? introSpace.total : choreography.total;
  check(
    `the intro ends with its timeline (${total} ms) and hands over to the header mark`,
    ended.state === null &&
      !ended.shown &&
      ended.mark === "visible" &&
      ended.t - playing.t < total + MARGIN,
    `${ended.t - (playing?.t ?? 0)} ms`,
  );

  await page.goto(BASE + "/work", 100);
  const repeat = await page.eval(STATE);
  check(
    "the intro shows once per session",
    repeat.state === null && !repeat.shown,
    JSON.stringify(repeat),
  );

  // Early, before the space is on the screen, and late, in mid flight.
  for (const at of [300, 3400]) {
    await again();
    await start("/about");
    await page.wait(at);
    await page.press("Tab");
    await page.wait(320);
    const skipped = await page.eval(STATE);
    const title = await page.eval(
      `(() => { let o = 1; for (let e = document.querySelector("main h1"); e; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; })()`,
    );
    check(
      `any key skips the intro at ${at} ms, and the page is there`,
      skipped.state === null && !skipped.shown && title === 1,
      JSON.stringify({ ...skipped, title }),
    );
  }

  await reduceMotion(page);
  await again();
  await start("/");
  const still = (await watch()).seen;
  check(
    "reduced motion: a still mark that fades",
    still.some((step) => step.state === "still") &&
      still.some((step) => step.state === "fade") &&
      still.at(-1).state === null,
    still.map((step) => step.state).join(" > "),
  );
  await reduceMotion(page, false);

  await again();
  await page.send("Emulation.setScriptExecutionDisabled", { value: true });
  await page.goto(BASE + "/", 300);
  check(
    "without JavaScript the intro never covers the page",
    !(await page.eval(STATE)).shown,
  );
}
