/*
  Records a film of the site (D42):

    npm run build && npm run start            (in one terminal)
    node scripts/film/record.mjs [address]    (in another)
    node scripts/film/encode.mjs

  It opens the real site in a browser of its own, with the film's clock in
  it (clock.js), and plays the storyboard (storyboard.mjs): 60 pictures for
  every second, each saved whole as a PNG in .verify/film/frames.

    FROM=12 TO=20    only the pictures between these seconds (what comes
                     before is played too, but not saved)
    EVERY=6          only every sixth picture: a quick look
*/
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { launch } from "../verify/cdp.mjs";
import { play, PICTURE } from "./storyboard.mjs";

const base = process.argv[2] ?? "http://localhost:3000";
const { FROM = 0, TO = Infinity, EVERY = 1 } = process.env;
const OUT = process.env.OUT ?? ".verify/film/frames";
const FPS = 60;
const STEP = 1000 / FPS;

mkdirSync(OUT, { recursive: true });
const page = await launch({
  gpu: true,
  intro: true,
  // The film has its own clock, so the browser need not wait for a screen's.
  args: ["--disable-frame-rate-limit", "--disable-gpu-vsync"],
});
const clock = readFileSync(new URL("clock.js", import.meta.url), "utf8");

/** The film so far. */
let count = 0;
const pointer = { x: PICTURE.width / 2, y: PICTURE.height / 2, on: false };
let scroll;
const began = Date.now();

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** One picture later. */
async function frame() {
  if (count / FPS > Number(TO)) throw new Error("END");
  if (pointer.on)
    await page.send("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: pointer.x,
      y: pointer.y,
    });
  let state = await page.eval(
    `film.step(${STEP}, ${scroll === undefined ? "undefined" : scroll.toFixed(3)})`,
  );
  // Whatever is on its way arrives before the picture is taken.
  for (let i = 0; state.loading && i < 200; i++) {
    await wait(25);
    state = await page.eval("film.settle().then(film.state)");
  }
  if (state.errors.length) console.log("page error:", state.errors.at(-1));
  if (count / FPS >= Number(FROM) && count % Number(EVERY) === 0) {
    const { data } = await page.send("Page.captureScreenshot", {
      format: "png",
      optimizeForSpeed: true,
    });
    const name = String(count).padStart(5, "0");
    writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, "base64"));
  }
  count += 1;
  if (count % 300 === 0)
    console.log(
      `${(count / FPS).toFixed(0)} s of film, ${((Date.now() - began) / 1000).toFixed(0)} s of work`,
    );
}

const film = {
  page,
  pointer,
  /** Seconds since the film began. */
  time: () => count / FPS,
  /** `draw(u)` before every picture, with u from 0 to 1, for `seconds`. */
  async run(seconds, draw = () => {}) {
    const all = Math.max(1, Math.round(seconds * FPS));
    for (let i = 1; i <= all; i++) {
      draw(i / all, film.time());
      await frame();
    }
  },
  scrollTo: (y) => void (scroll = y),
  scrolled: () => scroll ?? 0,
  /** The page changed: it starts at its top, on its own. */
  released: () => void (scroll = undefined),
  async press() {
    for (const type of ["mousePressed", "mouseReleased"])
      await page.send("Input.dispatchMouseEvent", {
        type,
        x: pointer.x,
        y: pointer.y,
        button: "left",
        buttons: type === "mousePressed" ? 1 : 0,
        clickCount: 1,
      });
  },
};

try {
  await page.viewport(PICTURE.width, PICTURE.height, { scale: PICTURE.scale });
  // The room draws on the page's own thread, as it does in browsers without
  // worker canvases (stage.ts), so both are always in the same picture.
  await page.send("Page.addScriptToEvaluateOnNewDocument", {
    source: `delete HTMLCanvasElement.prototype.transferControlToOffscreen;\n${clock.replaceAll("FILM_EPOCH", String(PICTURE.epoch))}`,
  });
  await page.goto(base + "/", 300);
  await play(film);
} catch (error) {
  if (error.message !== "END") throw error;
} finally {
  await page.close();
}
console.log(
  `${count} pictures (${(count / FPS).toFixed(1)} s) in ${((Date.now() - began) / 1000).toFixed(0)} s`,
);
