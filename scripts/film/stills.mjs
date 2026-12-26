/*
  Single pictures of the site in the film's light, for a gallery or a gig
  page (D43). They are set like shots of a film and written as PNG and JPEG:

    FILM=1 npm run build && npm run start     (in one terminal)
    node scripts/film/stills.mjs [address]    (in another)

    ONLY=site      only this one
    OUT=folder     another place than .verify/film/stills

  2560 by 1538 is twice Fiverr's own size for a gig image, 1280 by 769.
*/
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { launch } from "../verify/cdp.mjs";
import { dials, mesh, plan, SCORES, split } from "./audit.mjs";
import { bring, prepare } from "./pictures.mjs";
import { stage } from "./song2.mjs";
import { PICTURE, pictures as art } from "./song3.mjs";

const sharp = createRequire(import.meta.url)("sharp");
const base = process.argv[2] ?? "http://localhost:3000";
const OUT = process.env.OUT ?? ".verify/film/stills";
const PARTS = `${OUT}/parts`;
const only = process.env.ONLY?.split(",");
const SIZE = { w: 2560, h: 1538 };
mkdirSync(PARTS, { recursive: true });

/* --- The site's own pages, as anyone sees them ----------------------------- */
const DESKTOP = { width: 1536, height: 864, scale: 2.5 };
const PHONE = { width: 402, height: 874, scale: 3 };
const PAGES = {
  "d-home": { path: "/", ...DESKTOP },
  "d-nexus": { path: "/work/nexus", ...DESKTOP },
  "d-work": { path: "/work", ...DESKTOP },
  "p-home": { path: "/", ...PHONE },
  "p-talos": { path: "/work/project-talos", ...PHONE },
  "p-contact": { path: "/contact", ...PHONE },
  // The home page, half of it looked through (audit.mjs).
  "d-audit": { path: "/", ...DESKTOP, through: 0.5 },
  "audit-scores": { path: "/", width: 760, height: 830, scale: 2.5, scores: 1 },
};
const sheet = (name) => ({ file: `${PARTS}/${name}.png` });
/** A line under the picture: what it is, in the site's own type. */
const line = (words, size = 300) => ({ words, gap: 0.22, size });
const small = (words) => ({
  ...{ words, face: "orbitron", weight: 500, gap: 0.24, size: 160 },
  ink: "#a9adb3",
});
const pictures = {
  ...art,
  "work-name": line("PROJECT TALOS"),
  "work-kind": small("BRAND IDENTITY // GAMING"),
  "site-name": line("3D PORTFOLIO WEBSITE"),
  "site-kind": small("DESIGNED AND BUILT IN CODE"),
  "audit-name": line("WEBSITE AUDIT"),
  "audit-kind": small("SPEED // ACCESSIBILITY // SEO"),
  ...Object.fromEntries(Object.keys(PAGES).map((name) => [name, sheet(name)])),
};

/* --- The stills ------------------------------------------------------------ */
/** The two lines at the foot of a still that has them. */
const foot = (name, y) => [
  { picture: `${name}-name`, at: [0, y, 0], size: 0.17, over: 1 },
  { picture: `${name}-kind`, at: [0, y - 0.19, 0], size: 0.052, over: 1 },
];
/** A page on a screen: a hairline of steel around it. */
const screen = (picture, wide, at, size, yaw) => [
  { picture, at, size, turned: [yaw, 0, 0] },
  {
    ...{ at, size: size + 0.012, turned: [yaw, 0, 0], over: -0.01 },
    wide: (wide * size + 0.012) / (size + 0.012),
    tint: [0.2, 0.21, 0.22],
  },
];
const look = { ...stage, air: 0, lens: 34, blur: 0.2, near: 0.2, yaw: 0 };

const stills = [
  {
    // The landing page itself: the name, and the head above it.
    name: "landing",
    path: "/",
    width: 1180,
    words: 1,
    shot: { hold: 0, light: 1.18, ring: 1.3, room: 1.1, signal: 1.5 },
  },
  {
    // The work: the mark, and what belongs to it around it.
    name: "work",
    path: "/work/project-talos",
    width: 1280,
    bring: ["dossier", "akira", "mk1", "desk", "work-name", "work-kind"],
    shot: {
      ...look,
      ...{ view: 2.7, aim: [0, 0, 0] },
      cast: [
        {
          picture: "dossier",
          ...{ at: [-1.24, 0.82, -0.9], size: 1.2, turned: [0.3, 0, 0] },
        },
        {
          picture: "akira",
          ...{ at: [1.24, 0.82, -0.9], size: 1.2, turned: [-0.3, 0, 0] },
          tint: [0.85, 0.85, 0.85],
        },
        {
          picture: "mk1",
          ...{ at: [-1.24, -0.44, -0.9], size: 1.2, turned: [0.3, 0, 0] },
        },
        {
          picture: "desk",
          ...{ at: [1.24, -0.44, -0.9], size: 1.2, turned: [-0.3, 0, 0] },
          part: [0, 0.18, 1, 0.655],
          tint: [1.15, 1.15, 1.15],
        },
        {
          show: "talos",
          ...{ at: [0, 0.2, 0.1], size: 1.02, turned: [-0.3, 0.06, 0] },
          ...{ light: 1.1, signal: 2, over: 0.5 },
        },
        ...foot("work", -1.05),
      ],
    },
  },
  {
    // The site: on a screen, and on phones.
    name: "site",
    path: "/work/nexus",
    width: 1280,
    bring: ["d-nexus", "p-home", "p-talos", "site-name", "site-kind"],
    shot: {
      ...look,
      ...{ view: 2.5, aim: [0, 0, 0] },
      cast: [
        ...screen("d-nexus", 16 / 9, [-0.67, 0.24, -0.4], 1.56, 0.2),
        ...screen("p-home", 402 / 874, [0.82, 0.22, 0.05], 1.54, -0.12),
        ...screen("p-talos", 402 / 874, [1.58, 0.22, -0.05], 1.54, -0.22),
        ...foot("site", -0.9),
      ],
    },
  },
  {
    // An audit: the page looked through, and what was measured on it.
    name: "audit",
    path: "/work/nexus",
    width: 1280,
    bring: ["d-audit", "audit-scores", "audit-name", "audit-kind"],
    shot: {
      ...look,
      ...{ view: 2.5, aim: [0, 0, 0] },
      cast: [
        ...screen("d-audit", 16 / 9, [-0.67, 0.3, -0.2], 1.49, 0.14),
        {
          picture: "audit-scores",
          ...{ at: [1.37, 0.3, 0], size: 1.36, turned: [-0.1, 0, 0] },
        },
        { picture: "audit-name", at: [0, -0.78, 0], size: 0.235, over: 1 },
        { picture: "audit-kind", at: [0, -1.02, 0], size: 0.056, over: 1 },
      ],
    },
  },
];

/* --- Taking them ----------------------------------------------------------- */
const part = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const before = (
  clean,
  through,
) => `delete HTMLCanvasElement.prototype.transferControlToOffscreen;
${part("clock.js").replaceAll("FILM_EPOCH", String(PICTURE.epoch))}
${part("shutter.js")}
${through ? mesh : ""}
if (${clean}) {
  // No dust in the air: in a still, a speck beside a letter reads as a dot.
  const draw = WebGL2RenderingContext.prototype.drawArraysInstanced;
  WebGL2RenderingContext.prototype.drawArraysInstanced = function (...all) {
    if (all[3] !== 220) draw.apply(this, all);
  };
}
addEventListener("DOMContentLoaded", () => {
  const style = document.createElement("style");
  style.textContent =
    "body > :not(.space) { opacity: var(--film-words, 1) !important } .target-lock { display: none !important }";
  document.head.append(style);
});`;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function open(path, { width, height, scale }, clean, through) {
  const page = await launch({
    gpu: true,
    intro: false,
    args: ["--disable-frame-rate-limit", "--disable-gpu-vsync"],
  });
  await page.viewport(width, height, { scale });
  await page.send("Page.addScriptToEvaluateOnNewDocument", {
    source: before(Boolean(clean), through),
  });
  await page.goto(base + path, 300);
  const step = async (call) => {
    let state = await page.eval(call);
    for (let i = 0; state.loading && i < 300; i++) {
      await wait(25);
      state = await page.eval("film.settle().then(film.state)");
    }
    return state;
  };
  for (let i = 0; i < 400; i++) {
    const state = await step("film.step(33)");
    if (state.space && state.now > 7000) break;
  }
  const take = async () => {
    const { data } = await page.send("Page.captureScreenshot", {
      format: "png",
    });
    return Buffer.from(data, "base64");
  };
  return { page, step, take };
}

for (const still of stills.filter(({ name }) => !only || only.includes(name))) {
  const needed = (still.bring ?? []).filter((name) => PAGES[name]);
  // (At most three at once: each has a browser of its own.)
  const visit = async (name) => {
    const one = PAGES[name];
    const { page, take } = await open(one.path, one);
    if (one.scores) {
      const clear = { color: { r: 0, g: 0, b: 0, a: 0 } };
      await page.send("Emulation.setDefaultBackgroundColorOverride", clear);
      await page.eval(
        `(${dials})(${JSON.stringify(SCORES)}, "MY OWN SITE // LIGHTHOUSE DESKTOP")`,
      );
    }
    let picture = await take();
    await page.close();
    if (one.through) {
      // Its lines are one pixel wide: about as large as they will be seen.
      const inside = await open(one.path, { ...one, scale: 1.25 }, true, true);
      await inside.page.eval(`(${plan})()`);
      const shot = { hold: 0, light: 1.5, ring: 1.1, room: 0.12, signal: 1.6 };
      const moments = JSON.stringify([{ ms: 16, shot }]);
      for (let i = 0; i < 3; i++)
        await inside.step(`film.shoot({ moments: ${moments}, words: 1 })`);
      picture = await split(picture, await inside.take(), one.through);
      await inside.page.close();
    }
    writeFileSync(`${PARTS}/${name}.png`, picture);
  };
  await Promise.all(needed.map(visit));
  const mine = Object.fromEntries(
    (still.bring ?? []).map((name) => [name, pictures[name]]),
  );
  // (The pages are new each time; the artwork is kept.)
  await prepare(
    Object.fromEntries(Object.entries(mine).filter(([name]) => !PAGES[name])),
    PARTS,
    base,
  );
  const scale = (SIZE.w * 1.25) / still.width;
  const { page, step, take } = await open(
    still.path,
    {
      width: still.width,
      height: Math.round((still.width * SIZE.h) / SIZE.w),
      scale,
    },
    !still.words,
  );
  try {
    await bring(page, mine, PARTS, still.bring ?? []);
    const moments = JSON.stringify([{ ms: 16, shot: still.shot }]);
    for (let i = 0; i < 3; i++)
      await step(
        `film.shoot({ moments: ${moments}, words: ${still.words ?? 0} })`,
      );
    const picture = sharp(await take()).resize(SIZE.w, SIZE.h, {
      fit: "cover",
      kernel: "lanczos3",
    });
    await picture.clone().png().toFile(`${OUT}/fiverr-${still.name}.png`);
    await picture
      .jpeg({ quality: 94, chromaSubsampling: "4:4:4" })
      .toFile(`${OUT}/fiverr-${still.name}.jpg`);
    console.log(`${still.name}: done`);
  } finally {
    await page.close();
  }
}
