/*
  Records the film that is cut to a song (song.mjs, D43):

    FILM=1 npm run build && npm run start      (in one terminal)
    node scripts/film/listen.mjs <song.mp3>    (in another: once)
    node scripts/film/shoot.mjs [address]
    node scripts/film/cut.mjs

  Like record.mjs it plays the real site under a controlled clock, so no
  picture is ever late. Here every shot has a browser of its own, two at a
  time, and each picture has a shutter (shutter.js).

    SHOTS=talos,nexus   only these shots
    FROM=32 TO=34       only the pictures between these beats
    EVERY=8 SCALE=1 SHUTTER=0.2   a quick look: every eighth picture, small,
                        with less motion blur
    STORY=song2         another storyboard: song2.mjs

  A shot that a storyboard takes over from an earlier film (`kept`) is not
  recorded again: keep.mjs puts its pictures in place.
*/
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { launch } from "../verify/cdp.mjs";
import { beatOf, FPS, pictureOf } from "./beat.mjs";
import { bring, prepare } from "./pictures.mjs";

const base = process.argv[2] ?? "http://localhost:3000";
const story = await import(`./${process.env.STORY ?? "song"}.mjs`);
const { PICTURE, shots, pictures = {}, folder = ".verify/film/song" } = story;
const { FROM = -Infinity, TO = Infinity, EVERY = 1 } = process.env;
const SCALE = Number(process.env.SCALE);
const OUT = process.env.OUT ?? `${folder}/frames`;
const HUNG = `${folder}/pictures`;
const wanted = process.env.SHOTS?.split(",");
/** How long the shutter stays open: half of a picture's time, as in film. */
const OPEN = 0.5;
/** A quick look needs fewer looks through it. */
const SHUTTER = Number(process.env.SHUTTER ?? 1);
mkdirSync(OUT, { recursive: true });

const part = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const before = `delete HTMLCanvasElement.prototype.transferControlToOffscreen;
${part("clock.js").replaceAll("FILM_EPOCH", String(PICTURE.epoch))}
${part("shutter.js")}
addEventListener("DOMContentLoaded", () => {
  const style = document.createElement("style");
  // (The brackets under the pointer keep their own: they are often hidden.)
  style.textContent =
    "body > :not(.space, .target-lock) { opacity: var(--film-words, 1) !important }";
  document.head.append(style);
});`;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function shoot(shot) {
  const began = Date.now();
  const first = pictureOf(shot.from);
  const end = pictureOf(shot.to);
  const page = await launch({
    gpu: true,
    intro: shot.intro ?? false,
    args: ["--disable-frame-rate-limit", "--disable-gpu-vsync"],
  });
  let taken = 0;
  try {
    await page.viewport(PICTURE.width, PICTURE.height, {
      scale: shot.still?.scale ?? (SCALE || shot.scale || PICTURE.scale),
    });
    await page.send("Page.addScriptToEvaluateOnNewDocument", {
      source: before,
    });
    await page.goto(base + shot.path, 300);

    /** Whatever is on its way arrives before the film goes on. */
    const arrived = async (state) => {
      for (let i = 0; state.loading && i < 300; i++) {
        await wait(25);
        state = await page.eval("film.settle().then(film.state)");
      }
      if (state.errors.length)
        throw new Error(`${shot.name}: ${state.errors.at(-1)}`);
      return state;
    };
    const take = async (name) => {
      const { data } = await page.send("Page.captureScreenshot", {
        format: "png",
        optimizeForSpeed: true,
      });
      writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, "base64"));
      taken += 1;
    };
    const press = async (link) => {
      const at = await page.eval(`(() => {
        const r = document.querySelector(${JSON.stringify(link)}).getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      })()`);
      await page.clickAt(at.x, at.y);
    };

    // Before the shot: the page stands, as if it had long been there. Or, if
    // the site is to start in it, the film comes in at the right moment.
    if (shot.intro) {
      for (let i = 0; i < Math.round(shot.skip * 60); i++)
        await arrived(await page.eval(`film.step(${1000 / 60})`));
    } else {
      // (On an empty stage nobody sees the page.)
      const long = !shot.still && shot.shot(shot.from)?.bare ? 2600 : 6500;
      for (let i = 0; i < 400; i++) {
        const state = await arrived(await page.eval("film.step(33)"));
        if (state.space && state.now > long) break;
      }
      if (!(await page.eval("film.state().space")))
        throw new Error(`${shot.name}: the space did not start`);
    }

    if (shot.seen)
      for (let i = 1; i <= 80; i++) {
        const way = i <= 40 ? i / 40 : 2 - i / 40;
        const y = Math.max(
          way * shot.seen,
          i > 40 ? shot.scroll(shot.from) : 0,
        );
        await arrived(await page.eval(`film.step(33, ${y})`));
      }
    await bring(page, pictures, HUNG, shot.bring ?? []);

    if (shot.still) {
      const { scroll } = shot.still;
      for (let i = 0; i <= 40; i++)
        await arrived(await page.eval(`film.step(33, ${(scroll * i) / 40})`));
      for (let i = 0; i < 90; i++)
        await arrived(await page.eval(`film.step(33, ${scroll})`));
      await take(`still-${shot.name}`);
      return;
    }

    let pressed = false;
    let file = null;
    /** Seconds of the film that the site has seen. */
    let seen = first / FPS;
    for (let k = first; k < end; k++) {
      // The first picture can stand a hair before the shot's own beat.
      const b = Math.max(shot.from, beatOf(k));
      if (b > Number(TO)) break;
      // The page needs one picture to answer the pointer, so it moves one early.
      const soon = beatOf(k + 1);
      const named = shot.files?.findLast(([on]) => on <= soon)?.[1];
      if (named && named !== file && !pressed) {
        file = named;
        const row = await page.eval(`(() => {
          const r = document.querySelector('main a[href="/work/${named}"]').getBoundingClientRect();
          return { x: r.x + r.width * 0.55, y: r.y + r.height / 2 };
        })()`);
        await page.send("Input.dispatchMouseEvent", {
          type: "mouseMoved",
          ...row,
        });
      } else if (shot.pointer) {
        const at = shot.pointer(b);
        if (at)
          await page.send("Input.dispatchMouseEvent", {
            type: "mouseMoved",
            x: at[0] * PICTURE.width,
            y: at[1] * PICTURE.height,
          });
      }
      if (shot.press && !pressed && b >= shot.press.at) {
        pressed = true;
        const { link, hidden } = shot.press;
        // A phone keeps its links in a menu: there it is pressed unseen.
        if (hidden)
          await page.eval(
            `document.querySelector(${JSON.stringify(link)}).click()`,
          );
        else await press(link);
      }

      // Another shot stands in this one's hole.
      const hole = shot.hole && b >= shot.hole[0] && b < shot.hole[1];
      const kept =
        !hole && b >= Number(FROM) && (k - first) % Number(EVERY) === 0;
      const count = kept ? Math.ceil(shot.samples(b) * SHUTTER) : 1;
      const moments = Array.from({ length: count }, (_, i) => {
        const at = (k + (i / count) * OPEN) / FPS;
        const when = Math.max(shot.from, beatOf(at * FPS));
        const ms = (at - seen) * 1000 * shot.pace(when);
        seen = at;
        return { ms, shot: shot.shot(when) };
      });
      await arrived(
        await page.eval(
          `film.shoot(${JSON.stringify({ moments, words: shot.words(b), y: shot.scroll?.(b) })})`,
        ),
      );
      if (kept) await take(String(k).padStart(5, "0"));
      if (kept && taken % 120 === 0)
        console.log(
          `${shot.name}: beat ${b.toFixed(1)}, ${taken} pictures, ${((Date.now() - began) / 1000).toFixed(0)} s`,
        );
    }
  } finally {
    await page.close();
  }
  console.log(
    `${shot.name}: done, ${taken} pictures in ${((Date.now() - began) / 1000).toFixed(0)} s`,
  );
}

if (!existsSync(".verify/film/song/beat.json"))
  throw new Error("Listen to the song first (listen.mjs).");
await prepare(pictures, HUNG, base);
const queue = shots
  .filter(({ kept }) => !kept)
  .filter(({ name }) => !wanted || wanted.includes(name))
  .filter(({ from, to }) => to > Number(FROM) && from < Number(TO))
  // The long ones first, so both browsers finish at about the same time.
  .sort((a, b) => b.to - b.from - (a.to - a.from));
const failed = [];
await Promise.all(
  Array.from({ length: Number(process.env.AT_ONCE ?? 2) }, async () => {
    for (let shot = queue.shift(); shot; shot = queue.shift()) {
      try {
        await shoot(shot);
      } catch (error) {
        failed.push(shot.name);
        console.log(`${shot.name}: FAILED, ${error.message}`);
      }
    }
  }),
);
if (failed.length) process.exitCode = 1;
