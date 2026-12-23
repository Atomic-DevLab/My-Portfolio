// Makes each page's poster: a small, soft picture of its own view of the
// space (D37). It is in the page from the first paint, so the room is there
// before the live space is, and it stays where that cannot run. The home
// page's 3D head gets a sharp still of its own, and so do each file
// (src/content/projects: a cover, and a wide still for its sheet) and each
// page's share image (src/app/_og): the page's set in the space, large. Run
// it again when the space or a page's opening changes:
//
//   npm run build && npm run start    (in one terminal)
//   node scripts/space/build-posters.mjs [http://localhost:3000] [parts]
//
// (The parts: "posters", "head", "covers", "share", or some of them with
// commas; all of them without it.) The pictures come from the site itself,
// standing still (reduced motion). The posters have the shape of a common
// browser window. Where the page's slot was in each of them goes into
// slots.json: space.css hangs the picture so that its slot lies on the
// page's, whatever the window's size, because that is what the space's own
// camera does with a page's set.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import sharp from "sharp";
import { launch } from "../verify/cdp.mjs";

const [base = "http://localhost:3000", only] = process.argv.slice(2);
const OUT = "src/components/space/posters";

const STATIONS = {
  home: "/",
  work: "/work",
  about: "/about",
  contact: "/contact",
  "project-talos": "/work/project-talos",
  nexus: "/work/nexus",
  "the-dossier": "/work/the-dossier",
  lost: "/not-found",
};
const SHAPES = {
  wide: { width: 1560, height: 730, out: 480, soft: 1.5, dense: 2.4 },
  tall: { width: 390, height: 700, out: 560, soft: 1.3, dense: 4 },
  cover: { width: 1280, height: 800, out: 1600 },
  still: { width: 1680, height: 700, out: 2400 },
  share: { width: 1200, height: 630 },
};
/**
 * Where a file's set hangs in its two pictures (a CSS inset), and what is
 * left out of it (`skip`). In the wide still it hangs high: the title runs
 * across the picture's foot (FileSheet.tsx).
 */
const COVERS = {
  talos: {
    path: "/work/project-talos",
    skip: "views frames links",
    cover: "9% 8% 9% 8%",
    still: "3% 18% 33% 26%",
  },
  nexus: {
    path: "/work/nexus",
    skip: "",
    cover: "10% 6% 12% 8%",
    still: "2% 17% 27% 25%",
  },
  dossier: {
    path: "/",
    skip: "",
    cover: "3% 6% -8% 8%",
    still: "3% 20% 8% 26%",
  },
};
/** Where the set hangs in a share image: high, and to the right of the
 *  site's name. The title crosses its foot. */
const SHARE = {
  home: "2% 6% 14% 40%",
  "project-talos": "8% 4% 40% 44%",
  other: "8% 4% 36% 42%",
};

/**
 * What has been made, by file. It is written at the end, all at once: a
 * development server loads its pages again when a file of theirs changes,
 * which would be in the middle of the next picture.
 */
const made = new Map();

/** Waits until the space is drawing, and has had time for every screen. */
async function running(page, path) {
  for (let waited = 0; waited < 12_000; waited += 250) {
    const on = await page.eval("document.documentElement.dataset.space");
    if (on === "on") return page.wait(2000);
    await page.wait(250);
  }
  throw new Error(`${path}: the space is not running`);
}

/** Opens a browser that stands still, and leaves these layers out. */
async function open(name, scale, skip) {
  const { width, height } = SHAPES[name];
  const page = await launch({ gpu: true });
  await page.viewport(width, height, { scale, mobile: name === "tall" });
  await page.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await page.send("Page.addScriptToEvaluateOnNewDocument", {
    source: `document.addEventListener("DOMContentLoaded", () => {
      document.documentElement.dataset.spaceSkip = "${skip}";
    });`,
  });
  return page;
}

/**
 * Leaves the space alone on the screen, and takes its picture, once it has
 * faded in. An empty picture is not kept.
 */
async function picture(page) {
  await page.eval(`{
    const style = document.createElement("style");
    style.textContent = "body > :not(.space) { visibility: hidden !important } nextjs-portal { display: none !important }";
    document.head.append(style);
  }`);
  for (let tries = 0; tries < 10; tries++) {
    await page.wait(150 + tries * 400);
    const whole = await page.eval(
      "getComputedStyle(document.querySelector('.space')).opacity === '1'",
    );
    if (!whole) continue;
    const shot = await page.screenshot();
    const { channels } = await sharp(shot).stats();
    if (channels[0].stdev > 2) return shot;
  }
  throw new Error("the space stayed empty");
}

/** From the next page load on: the set hangs here, and no text dims it. */
const hang = (page, room) =>
  page.send("Page.addScriptToEvaluateOnNewDocument", {
    source: `document.addEventListener("DOMContentLoaded", () => {
      const style = document.createElement("style");
      style.textContent = "[data-space-slot] { position: fixed !important; inset: ${room} !important; width: auto !important; height: auto !important } [data-space-text] { display: none !important }";
      document.head.append(style);
    });`,
  });

/** What stands behind the words of each page's share image. */
async function share() {
  const page = await open("share", 1.5, "");
  try {
    for (const [station, path] of Object.entries(STATIONS)) {
      if (station === "lost") continue;
      const { identifier } = await hang(page, SHARE[station] ?? SHARE.other);
      await page.goto(base + path, 500);
      await running(page, path);
      await page.send("Page.removeScriptToEvaluateOnNewDocument", {
        identifier,
      });
      made.set(
        `src/app/_og/space/${station}.jpg`,
        await sharp(await picture(page))
          .removeAlpha()
          .resize({ width: SHAPES.share.width })
          .jpeg({ quality: 86, mozjpeg: true })
          .toBuffer(),
      );
    }
  } finally {
    await page.close();
  }
}

/** Each file's pictures, taken larger than they are kept: fine edges. */
async function covers(name) {
  await Promise.all(
    Object.entries(COVERS).map(async ([file, { path, skip, ...rooms }]) => {
      const page = await open(name, 1.5, skip);
      try {
        await hang(page, rooms[name]);
        await page.goto(base + path, 500);
        await running(page, path);
        made.set(
          `src/content/projects/${file}/${name}.jpg`,
          await sharp(await picture(page))
            .removeAlpha()
            .resize({ width: SHAPES[name].out })
            .jpeg({ quality: 88, mozjpeg: true })
            .toBuffer(),
        );
      } finally {
        await page.close();
      }
    }),
  );
}

/** The page's slot in the window: its middle, and its height. */
const slotOf = (page) =>
  page.eval(`(() => {
    const r = document.querySelector("[data-space-slot]").getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, h: r.height };
  })()`);

/** Takes one shape's posters. Returns where the slot was in each: the
 *  picture's height in slots, and the slot's middle across and down. */
async function posters(name) {
  const { width, height, out, soft } = SHAPES[name];
  const page = await open(name, 1, "head");
  const slots = {};
  try {
    for (const [station, path] of Object.entries(STATIONS)) {
      await page.goto(base + path, 500);
      await running(page, path);
      const slot = await slotOf(page);
      slots[station] = {
        size: +(height / slot.h).toFixed(4),
        x: +(slot.x / width).toFixed(4),
        y: +(slot.y / height).toFixed(4),
      };
      made.set(
        `${OUT}/${station}-${name}.avif`,
        await sharp(await picture(page))
          .removeAlpha()
          .resize({ height: out })
          .blur(soft)
          .avif({ quality: 46, effort: 9 })
          .toBuffer(),
      );
    }
  } finally {
    await page.close();
  }
  return slots;
}

/** Both shapes' posters, and their slots. */
async function allPosters() {
  const [wide, tall] = await Promise.all(windows.map(posters));
  made.set(
    `${OUT}/slots.json`,
    Buffer.from(`${JSON.stringify({ wide, tall }, null, 2)}\n`),
  );
}

/**
 * The head's still. The page has no see-through background, so the head is
 * taken twice, on black and on white: where the two agree it is solid, and
 * how far they differ is how much shows through.
 */
async function head(name) {
  const { dense } = SHAPES[name];
  const shots = [];
  for (const skip of ["alone", "alone white"]) {
    const page = await open(name, dense, skip);
    try {
      await page.goto(base, 500);
      await running(page, "/");
      const slot = await slotOf(page);
      const side = Math.round(slot.h * 1.15 * dense);
      // It may reach past the window: more room around it, then cut.
      const room = side;
      const { data, info } = await sharp(
        await sharp(await picture(page))
          .removeAlpha()
          .extend({
            top: room,
            bottom: room,
            left: room,
            right: room,
            background: skip === "alone" ? "#000" : "#fff",
          })
          .toBuffer(),
      )
        .extract({
          left: Math.round(slot.x * dense - side / 2) + room,
          top: Math.round(slot.y * dense - side / 2) + room,
          width: side,
          height: side,
        })
        .raw()
        .toBuffer({ resolveWithObject: true });
      shots.push({ data, side: info.width });
    } finally {
      await page.close();
    }
  }
  const [black, white] = shots;
  const { side } = black;
  const all = Buffer.alloc(side * side * 4);
  for (let i = 0; i < side * side; i++) {
    let through = 0;
    for (let k = 0; k < 3; k++)
      through += (white.data[i * 3 + k] - black.data[i * 3 + k]) / 3;
    const solid = Math.min(255, Math.max(0, 255 - through));
    for (let k = 0; k < 3; k++)
      all[i * 4 + k] = solid
        ? Math.min(255, (black.data[i * 3 + k] * 255) / solid)
        : 0;
    all[i * 4 + 3] = solid;
  }
  made.set(
    `${OUT}/head-${name}.avif`,
    await sharp(all, { raw: { width: side, height: side, channels: 4 } })
      .resize(1000)
      .avif({ quality: 58, effort: 6 })
      .toBuffer(),
  );
}

const windows = ["wide", "tall"];
const wanted = (part) => !only || only.split(",").includes(part);
// Three browsers at a time are what a small graphics card keeps up with.
if (wanted("head")) await Promise.all(windows.map(head));
await Promise.all([
  wanted("posters") && allPosters(),
  wanted("share") && share(),
]);
if (wanted("covers")) {
  await covers("cover");
  await covers("still");
}

for (const [file, data] of made) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
  console.log(`${file}  ${(data.length / 1024).toFixed(1)} KB`);
}
