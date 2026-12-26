/*
  The flat things a film hangs in the space (extras.ts, D43): the owner's own
  artwork, words set in the site's own type, and parts of its pages. A
  storyboard names them:

    { file: "MoodBoard/1-05.png", wide: 2667 }
    { words: "TALOS", weight: 300, gap: 0.2, ink: "#fff" }
    { page: "/work/nexus", part: "figure", scale: 5 }
    { disc: 1600, ink: "#e5352b" }        (a circle; `gate` is a triangle)

  `prepare` makes the files once and keeps them; `bring` puts the ones a shot
  needs into its page, as `window.spacePictures`.
*/
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { launch } from "../verify/cdp.mjs";

const sharp = createRequire(import.meta.url)("sharp");

export async function prepare(pictures, folder, base) {
  mkdirSync(folder, { recursive: true });
  const missing = Object.entries(pictures).filter(
    ([name, { file, page }]) =>
      (file || page) && !existsSync(`${folder}/${name}.png`),
  );
  for (const [name, { file, wide, paper = "#000" }] of missing)
    if (file)
      await sharp(file, { limitInputPixels: false })
        .resize(wide)
        .flatten({ background: paper })
        .png({ compressionLevel: 3 })
        .toFile(`${folder}/${name}.png`);
  const pages = missing.filter(([, one]) => one.page);
  if (!pages.length) return;
  const page = await launch({ gpu: true });
  try {
    for (const [name, one] of pages) {
      const { width = 1536, height = 864, scale = 4, part, still } = one;
      await page.viewport(width, height, { scale });
      await page.goto(`${base}${one.page}`, 2500);
      // Only the thing itself: without the room behind it.
      const box = await page.eval(`(async () => {
        const style = document.createElement("style");
        style.textContent = ".space, .target-lock { display: none !important } ${still ?? ""}";
        document.head.append(style);
        const it = document.querySelector(${JSON.stringify(part ?? "body")});
        it.scrollIntoView({ block: "center", behavior: "instant" });
        await new Promise((done) => setTimeout(done, 1500));
        const r = it.getBoundingClientRect();
        return { x: r.x, y: r.y + scrollY, width: r.width, height: r.height };
      })()`);
      const { data } = await page.send("Page.captureScreenshot", {
        format: "png",
        clip: { ...box, scale: 1 },
        captureBeyondViewport: true,
      });
      writeFileSync(`${folder}/${name}.png`, Buffer.from(data, "base64"));
    }
  } finally {
    await page.close();
  }
}

/** Runs in the page: a picture from a file, or words, on a canvas each. */
async function hang(given) {
  const all = (window.spacePictures ??= {});
  const root = getComputedStyle(document.documentElement);
  for (const [name, one] of Object.entries(given)) {
    const canvas = document.createElement("canvas");
    const pen = canvas.getContext("2d");
    if (one.data) {
      const image = new Image();
      image.src = `data:image/png;base64,${one.data}`;
      await image.decode();
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      pen.drawImage(image, 0, 0);
    } else if (one.gate) {
      const [w, h] = [Math.round(one.gate * 1.13), one.gate];
      canvas.width = w;
      canvas.height = h;
      pen.fillStyle = one.ink;
      pen.moveTo(2, 2);
      pen.lineTo(w - 2, 2);
      pen.lineTo(w / 2, h - 2);
      pen.fill();
    } else if (one.disc) {
      canvas.width = canvas.height = one.disc;
      pen.fillStyle = one.ink;
      pen.arc(one.disc / 2, one.disc / 2, one.disc / 2 - 2, 0, 7);
      pen.fill();
    } else {
      const { words, face = "title-face", weight = 300, gap = 0.12 } = one;
      const { size = 400, ink = "#fff", cap = 0.72 } = one;
      const family = root.getPropertyValue(`--font-${face}`);
      const font = `${weight} ${size}px ${family}`;
      await document.fonts.load(font, words);
      const lines = words.split("\n");
      const set = () => {
        pen.font = font;
        pen.letterSpacing = `${size * gap}px`;
        pen.fillStyle = ink;
        pen.textBaseline = "alphabetic";
      };
      set();
      const widths = lines.map((line) => pen.measureText(line).width);
      const step = size * (one.step ?? 1.15);
      const edge = size * 0.08;
      canvas.width = Math.ceil(Math.max(...widths) - size * gap + edge * 2);
      canvas.height = Math.ceil(
        size * cap + step * (lines.length - 1) + edge * 2,
      );
      set();
      lines.forEach((line, i) =>
        pen.fillText(line, edge, edge + size * cap + step * i),
      );
    }
    all[name] = canvas;
  }
  return Object.entries(all).map(([name, { width, height }]) => [
    name,
    width,
    height,
  ]);
}

export async function bring(page, pictures, folder, names) {
  for (const name of names) {
    const one = pictures[name];
    if (!one) throw new Error(`No picture is called "${name}".`);
    const data =
      one.file || one.page
        ? readFileSync(`${folder}/${name}.png`).toString("base64")
        : undefined;
    await page.eval(
      `(${hang})(${JSON.stringify({ [name]: { ...one, data } })})`,
    );
  }
}
