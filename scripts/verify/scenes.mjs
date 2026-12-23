// Review tools for the cinematic scenes (D30, D31). With the site running
// (`npm run start`, or `npm run dev` for the storyboards only):
//
//   npm run scenes -- storyboard [ms,ms,...]
//     Freezes the intro at exact times from its first paint and tiles the
//     frames into one image: .verify/scenes/intro-storyboard.jpg. Exact and
//     repeatable, whatever the machine's speed.
//
//   npm run scenes -- frames [runs]
//     Plays the intro on the GPU, arriving from another site as a visitor
//     does, and reports Chrome's verdict on each frame of its moving part:
//     dropped frames, and the longest run of them. Judge smoothness on a
//     production build: dev mode's extra JavaScript slows the page.
//
//   npm run scenes -- cut [path] [full|short] [ms,ms,...]
//     Plays a scene cut from Home to `path` (default /work) at a tenth of
//     the speed, through the scene console, and captures it at those times
//     of the cut: .verify/scenes/cut-storyboard.jpg.
//
//   npm run scenes -- cutframes [path] [runs]
//     Plays the full cut from Home to `path` on the GPU at full speed and
//     reports the same verdicts, from the click to the end of the cut,
//     except while the pages swap behind a still screen (from the push
//     until the reveal's still beat ends), where a dropped frame is unseen.
//
// BASE sets the address (default http://localhost:3000). VIEW sets the
// storyboards' viewport, e.g. VIEW=360x780 for a phone (default 1536x864).
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  cut,
  cutTotal,
  intro,
  introSpace,
} from "../../src/lib/choreography.ts";
import { launch } from "./cdp.mjs";

const BASE = process.env.BASE ?? "http://localhost:3000";
const OUT = join(process.cwd(), ".verify", "scenes");
mkdirSync(OUT, { recursive: true });
const [mode = "storyboard", arg, arg2, arg3] = process.argv.slice(2);
const [VIEW_W, VIEW_H] = (process.env.VIEW ?? "1536x864")
  .split("x")
  .map(Number);
const PHONE = VIEW_W < 768;

/** Tiles captured frames, two to a row, into one image. */
async function sheet(page, frames, name) {
  const cells = frames
    .map(
      ({ time, data }) =>
        `<figure><img src="data:image/jpeg;base64,${data}"><figcaption>${time} ms</figcaption></figure>`,
    )
    .join("");
  const html = join(OUT, `${name}.html`);
  writeFileSync(
    html,
    `<style>body{margin:0;background:#222;display:grid;grid-template-columns:repeat(2,768px);gap:4px}
    figure{margin:0;position:relative}img{width:768px;display:block}
    figcaption{position:absolute;top:4px;left:6px;font:14px monospace;color:#ff0;background:#000b;padding:0 4px}</style>${cells}`,
  );
  const cell = Math.round((768 * VIEW_H) / VIEW_W) + 4;
  await page.viewport(2 * 772, Math.ceil(frames.length / 2) * cell);
  await page.goto("file:///" + html.split("\\").join("/"), 500);
  const { data } = await page.send("Page.captureScreenshot", {
    format: "jpeg",
    quality: 82,
  });
  writeFileSync(join(OUT, `${name}.jpg`), Buffer.from(data, "base64"));
}

async function storyboard() {
  const times = (
    arg ?? "400,700,1000,1300,1600,1900,2300,2700,3100,3500,3900,4500"
  )
    .split(",")
    .map(Number);
  const page = await launch({ intro: true });
  await page.viewport(VIEW_W, VIEW_H, { scale: 1, mobile: PHONE });
  // Pause every animation as soon as the page exists; then set each frame.
  await page.send("Page.addScriptToEvaluateOnNewDocument", {
    source: `document.addEventListener("DOMContentLoaded", () => {
      const freeze = () => document.getAnimations().forEach((a) => a.pause());
      freeze(); requestAnimationFrame(freeze);
      document.documentElement.dataset.scenePaused = "";
    });`,
  });
  await page.goto(BASE + "/", 2500);
  const frames = [];
  for (const time of times) {
    await page.eval(`(async () => {
      // Scroll-driven animations (the edge gauge) have no clock time.
      for (const a of document.getAnimations()) { if (a.timeline !== document.timeline) continue; a.pause(); a.currentTime = ${time}; }
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    })()`);
    const { data } = await page.send("Page.captureScreenshot", {
      format: "jpeg",
      quality: 85,
    });
    frames.push({ time, data });
  }
  await sheet(page, frames, "intro-storyboard");
  await page.close();
  console.log(
    `Saved .verify/scenes/intro-storyboard.jpg (${times.length} frames)`,
  );
}

const SLOW = 10;

/** Home, at rest, with the scene console set to a tenth of the speed. */
async function homeAtSlowmo(page) {
  await page.goto(BASE + "/?scenes", 2500);
  await page.eval(`(async () => {
    const button = [...document.querySelectorAll("[data-scene-console] button")]
      .find((b) => b.textContent.trim() === "1/${SLOW}");
    button?.click();
    // Changing the speed re-times the page's own assembly: show the page
    // at rest instead, as it is when a visitor clicks.
    delete document.documentElement.dataset.boot;
    await new Promise((r) => setTimeout(r, 300));
  })()`);
}

async function cutBoard() {
  const target = arg ?? "/work";
  const kind = arg2 ?? "full";
  const times = (
    arg3 ??
    (kind === "full"
      ? "0,120,300,480,640,800,1000,1300,1700,1900,2100,2400,2700,3000,3300,3600"
      : "0,150,300,500,800,1000,1200,1500,1800,2100")
  )
    .split(",")
    .map(Number);
  const page = await launch();
  await page.viewport(VIEW_W, VIEW_H, { scale: 1, mobile: PHONE });
  // A short cut is a repeat: see the section once first.
  if (kind === "short") await page.goto(BASE + target, 2500);
  await homeAtSlowmo(page);
  const frames = [];
  const started = Date.now();
  await page.click(`header a[href="${target}"], main a[href="${target}"]`);
  for (const time of times) {
    const wait = started + time * SLOW - Date.now();
    if (wait > 0) await page.wait(wait);
    const { data } = await page.send("Page.captureScreenshot", {
      format: "jpeg",
      quality: 85,
    });
    frames.push({ time, data });
  }
  await sheet(page, frames, "cut-storyboard");
  await page.close();
  console.log(
    `Saved .verify/scenes/cut-storyboard.jpg (${kind} cut to ${target})`,
  );
}

async function cutFramesOnce(target) {
  const page = await launch({ gpu: true });
  await page.viewport(1536, 864, { scale: 1.25 });
  await page.goto(BASE + "/", 3000);
  const events = [];
  page.on("Tracing.dataCollected", ({ value }) => events.push(...value));
  const done = new Promise((resolve) =>
    page.on("Tracing.tracingComplete", resolve),
  );
  await page.send("Tracing.start", {
    traceConfig: {
      includedCategories: [
        "devtools.timeline",
        "disabled-by-default-devtools.timeline.frame",
        "blink.user_timing",
      ],
    },
    transferMode: "ReportEvents",
  });
  await page.wait(300);
  await page.click(`header a[href="${target}"], main a[href="${target}"]`);
  await page.wait(cutTotal("full") + 800);
  await page.send("Tracing.end");
  await done;
  await page.close();

  const click = events.find(
    (event) =>
      event.name === "EventDispatch" && event.args?.data?.type === "click",
  );
  const at = click.ts / 1000;
  const mark = (name) =>
    events.find((event) => event.name === name && event.pid === click.pid);
  const push = mark("cut-push").ts / 1000;
  const ready = mark("cut-ready").ts / 1000;
  // The page swap: from the push until the reveal's still beat ends. The
  // screen is still then, so dropped frames there cannot be seen.
  const swap = [push - at, ready + cut.full.still - at];
  const before = frameStats(events, click.pid, at, push);
  const after = frameStats(
    events,
    click.pid,
    ready + cut.full.still,
    ready + cut.full.still + cutTotal("full") - cut.full.push,
  );
  const worst =
    before.worst.frames >= after.worst.frames
      ? before.worst
      : { ...after.worst, at: after.worst.at + swap[1] };
  return {
    tally: `cover: ${before.tally}; reveal: ${after.tally}`,
    dropped: before.dropped + after.dropped,
    worst,
    swap,
  };
}

async function cutFrames() {
  const target = arg ?? "/work";
  const runs = Number(arg2 ?? 3);
  let worst = 0;
  for (let run = 1; run <= runs; run++) {
    const result = await cutFramesOnce(target);
    const [from, to] = result.swap.map(Math.round);
    console.log(`  page swap, still: ${from} to ${to} ms (not counted)`);
    worst = Math.max(worst, report(run, result));
  }
  verdict(worst);
}

/**
 * Chrome's own verdict on every frame (the PipelineReporter events behind
 * DevTools' frames track), between `from` and `to` (trace ms). A frame is
 * presented, partial (the compositor drew it without a main-thread update:
 * fine for compositor animations), dropped, or not wanted (nothing
 * changed: a deliberate hold, not a stall). A visible hitch is a run of
 * dropped frames while something moves.
 */
function frameStats(events, pid, from, to) {
  const frames = events
    .filter(
      (event) =>
        event.name === "PipelineReporter" &&
        event.ph === "b" &&
        event.pid === pid &&
        event.args?.frame_reporter &&
        event.ts / 1000 >= from &&
        event.ts / 1000 <= to,
    )
    .map((event) => ({
      at: event.ts / 1000,
      state: event.args.frame_reporter.state,
      counts: event.args.frame_reporter.affects_smoothness,
    }))
    .sort((a, b) => a.at - b.at);
  const tally = {};
  let run = 0;
  let worst = { frames: 0, at: 0 };
  for (const frame of frames) {
    tally[frame.state] = (tally[frame.state] ?? 0) + 1;
    if (frame.state === "STATE_DROPPED" && frame.counts) {
      run += 1;
      if (run > worst.frames) worst = { frames: run, at: frame.at - from };
    } else if (frame.state !== "STATE_NO_UPDATE_DESIRED") run = 0;
  }
  const short = (state) => state.replace("STATE_", "").toLowerCase();
  return {
    tally: Object.entries(tally)
      .map(([state, count]) => `${short(state)} ${count}`)
      .join(", "),
    dropped: frames.filter((f) => f.state === "STATE_DROPPED" && f.counts)
      .length,
    worst,
  };
}

async function framesOnce() {
  const page = await launch({ intro: true, gpu: true });
  await page.viewport(1536, 864, { scale: 1.25 });
  // Start on another site, so the page gets its own process as it would
  // for a visitor (from about:blank the old page's teardown adds a stall).
  await page.goto("data:text/html,start", 1500);
  const events = [];
  page.on("Tracing.dataCollected", ({ value }) => events.push(...value));
  const done = new Promise((resolve) =>
    page.on("Tracing.tracingComplete", resolve),
  );
  await page.send("Tracing.start", {
    traceConfig: {
      includedCategories: [
        "devtools.timeline",
        "disabled-by-default-devtools.timeline.frame",
      ],
    },
    transferMode: "ReportEvents",
  });
  await page.send("Page.navigate", { url: BASE + "/" });
  await page.wait(introSpace.latest + 400);
  // Which of its two versions plays: over the living space, or without it.
  const space = await page.eval(
    `"introSpace" in document.documentElement.dataset`,
  );
  const { total, rest } = space ? introSpace : intro;
  await page.wait(total - introSpace.latest + 1100);
  await page.send("Tracing.end");
  await done;
  await page.close();

  const parse = events.find((event) => event.name === "ParseHTML");
  const first = Math.min(
    ...events
      .filter((event) => event.name === "DrawFrame" && event.pid === parse.pid)
      .map((event) => event.ts / 1000),
  );
  // The moving part: from the end of the still beat until the page has
  // been born and the footer and edge rails are up (D33). After that the
  // large layers are folded back into the page on a still frame, unseen.
  return frameStats(
    events,
    parse.pid,
    first + intro.still,
    first + rest.start + rest.duration,
  );
}

/** Prints one run's verdicts; returns its longest run of dropped frames. */
function report(run, { tally, dropped, worst }) {
  console.log(
    `run ${run}: ${dropped} dropped frames (${tally}); longest run ${worst.frames} at ${Math.round(worst.at)} ms`,
  );
  return worst.frames;
}

function verdict(worst) {
  console.log(
    worst <= 1
      ? "PASS  never more than one dropped frame in a row"
      : `FAIL  ${worst} dropped frames in a row: a visible hitch`,
  );
}

async function frames() {
  const runs = Number(arg ?? 3);
  let worst = 0;
  for (let run = 1; run <= runs; run++) {
    worst = Math.max(worst, report(run, await framesOnce()));
  }
  verdict(worst);
}

if (mode === "frames") await frames();
else if (mode === "cut") await cutBoard();
else if (mode === "cutframes") await cutFrames();
else await storyboard();
