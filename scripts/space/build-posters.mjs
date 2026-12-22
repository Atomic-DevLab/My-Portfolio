// Makes each page's poster: a small, soft picture of its own view of the
// space (D37). It is in the page from the first paint, so the room is there
// before the live space is, and it stays where that cannot run. The home
// page's 3D head gets a sharp still of its own, and so do each file's cover
// (src/content/projects) and each page's share image (src/app/_og): the
// page's set in the space, large. Run it again when the space or a page's
// opening changes:
//
//   npm run build && npm run start    (in one terminal)
//   node scripts/space/build-posters.mjs [http://localhost:3000] [part]
//
// (The part: "posters", "head", "covers" or "share"; all of them without
// it.) The pictures come from the site itself, standing still (reduced
// motion). The posters have the shape of a common browser window; space.css
// scales them by height, as the space's own camera does, so they line up
// with it.
import { mkdirSync } from "node:fs";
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
  cover: { width: 1600, height: 960 },
  share: { width: 1200, height: 630 },
};
/**
 * A cover's picture is wider than the set in it, which hangs to the right:
 * the file's title stands in front of the left part (FileSheet.tsx).
 * `room` is where the set hangs in the picture (a CSS inset), `skip` what
 * is left out of it.
 */
const COVERS = {
  talos: {
    path: "/work/project-talos",
    room: "11% 6% 13% 26%",
    skip: "views frames links",
  },
  nexus: { path: "/work/nexus", room: "10% 2% 14% 24%", skip: "" },
  dossier: { path: "/", room: "3% 3% -9% 30%", skip: "" },
};
/** Where the set hangs in a share image: the title takes the foot. */
const SHARE = {
  home: "2% 3% 14% 38%",
  "project-talos": "13% 1% 20% 50%",
  other: "14% 1% 22% 44%",
};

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

/** Leaves the space alone on the screen, and takes its picture. */
async function picture(page) {
  await page.eval(`{
    const style = document.createElement("style");
    style.textContent = "body > :not(.space) { visibility: hidden !important }";
    document.head.append(style);
  }`);
  await page.wait(150);
  return page.screenshot();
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
  mkdirSync("src/app/_og/space", { recursive: true });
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
      const file = `src/app/_og/space/${station}.jpg`;
      report(
        file,
        await sharp(await picture(page))
          .removeAlpha()
          .resize({ width: SHAPES.share.width })
          .jpeg({ quality: 86, mozjpeg: true })
          .toFile(file),
      );
    }
  } finally {
    await page.close();
  }
}

/** Each file's cover, taken larger than it is kept, so its edges are fine. */
async function covers() {
  await Promise.all(
    Object.entries(COVERS).map(async ([file, { path, room, skip }]) => {
      const page = await open("cover", 1.5, skip);
      try {
        await hang(page, room);
        await page.goto(base + path, 500);
        await running(page, path);
        const out = `src/content/projects/${file}/cover.jpg`;
        report(
          out,
          await sharp(await picture(page))
            .removeAlpha()
            .resize({ width: 2000 })
            .jpeg({ quality: 88, mozjpeg: true })
            .toFile(out),
        );
      } finally {
        await page.close();
      }
    }),
  );
}

const report = (file, { size }) =>
  console.log(`${file}  ${(size / 1024).toFixed(1)} KB`);

async function posters(name) {
  const { out, soft } = SHAPES[name];
  const page = await open(name, 1, "head");
  try {
    for (const [station, path] of Object.entries(STATIONS)) {
      await page.goto(base + path, 500);
      await running(page, path);
      const file = `${OUT}/${station}-${name}.avif`;
      report(
        file,
        await sharp(await picture(page))
          .removeAlpha()
          .resize({ height: out })
          .blur(soft)
          .avif({ quality: 46, effort: 9 })
          .toFile(file),
      );
    }
  } finally {
    await page.close();
  }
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
      const slot = await page.eval(`(() => {
        const r = document.querySelector("[data-space-slot]").getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2, h: r.height };
      })()`);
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
  const file = `${OUT}/head-${name}.avif`;
  report(
    file,
    await sharp(all, { raw: { width: side, height: side, channels: 4 } })
      .resize(1000)
      .avif({ quality: 58, effort: 6 })
      .toFile(file),
  );
}

const windows = ["wide", "tall"];
const wanted = (part) => !only || only === part;
// Three browsers at a time are what a small graphics card keeps up with.
await Promise.all([
  ...(wanted("head") ? windows.map(head) : []),
  ...(wanted("posters") ? windows.map(posters) : []),
]);
if (wanted("covers")) await covers();
if (wanted("share")) await share();
