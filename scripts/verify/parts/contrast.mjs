// Contrast of every line of text over what is really behind it: the space
// is a live picture, so no colour value can answer this. Each line is made
// transparent, the picture behind it is read, and its lightest part (or
// darkest, for dark text) is compared with the text's own colour.
import { createRequire } from "node:module";
import { BASE, FORM, LAYOUTS, resize } from "../common.mjs";

const sharp = createRequire(import.meta.url)("sharp");

/** In two halves of about the same length, which run side by side. */
const PAGES = {
  main: ["/", "/work", "/about", "/contact", "/nope"],
  files: ["/work/nexus", "/work/the-dossier", "/work/project-talos"],
};
/** What the sticky header covers, in px. */
const HEADER = 74;

// Text on artwork and in the browser's own controls is not ours to judge.
const LINES = `(() => {
  const out = [];
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = (css) => { probe.clearRect(0, 0, 1, 1); probe.fillStyle = css; probe.fillRect(0, 0, 1, 1); return [...probe.getImageData(0, 0, 1, 1).data]; };
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const node = walk.currentNode, el = node.parentElement;
    if (!node.data.trim() || el.closest('[aria-hidden="true"], .sr-only, .cut, .intro, script, style, noscript')) continue;
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const style = getComputedStyle(el);
    let opacity = 1;
    for (let e = el; e; e = e.parentElement) opacity *= +getComputedStyle(e).opacity;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      if (r.width < 4 || r.height < 4 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
      if (r.top < ${HEADER} && !el.closest("header")) continue;
      out.push({ text: node.data.trim().slice(0, 40), x: r.x, y: r.y, w: r.width, h: r.height, color: rgb(style.color), opacity, size: parseFloat(style.fontSize), weight: +style.fontWeight });
    }
  }
  return out;
})()`;

const HIDE = `(() => {
  const style = document.createElement("style");
  style.id = "verify-hide";
  style.textContent = "*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; transition: none !important; caret-color: transparent !important; text-decoration-color: transparent !important }";
  document.head.append(style);
})()`;

const linear = (c) =>
  c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4;
const luminance = ([r, g, b]) =>
  0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);

/** The line's contrast with the worst twentieth of what is behind it. */
function contrastOf(line, { data, info }) {
  const back = [];
  const right = Math.min(info.width, line.x + line.w);
  const bottom = Math.min(info.height, line.y + line.h);
  for (let y = Math.max(0, Math.floor(line.y)); y < bottom; y++)
    for (let x = Math.max(0, Math.floor(line.x)); x < right; x += 2) {
      const i = (y * info.width + x) * 3;
      back.push([data[i], data[i + 1], data[i + 2]]);
    }
  if (back.length < 8) return null;
  back.sort((a, b) => luminance(a) - luminance(b));
  const dark = luminance(line.color) < 0.1;
  const behind = back[Math.floor(back.length * (dark ? 0.05 : 0.95))];
  const alpha = (line.color[3] / 255) * line.opacity;
  const shown = behind.map((c, i) => line.color[i] * alpha + c * (1 - alpha));
  const [a, b] = [luminance(shown), luminance(behind)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export async function contrast({ check, open }, width, half) {
  const page = await open();
  const { height } = LAYOUTS[width];
  await resize(page, { ...LAYOUTS[width], scale: 1 });
  for (const route of PAGES[half]) {
    await page.goto(BASE + route, 3200);
    const last =
      (await page.eval("document.documentElement.scrollHeight")) - height;
    const lines = new Map();
    // Each step starts where the last one's readable part ended.
    const step = height - HEADER - 40;
    for (let top = 0; ; top = Math.min(top + step, last)) {
      await page.eval(`window.scrollTo({ top: ${top}, behavior: "instant" })`);
      // The blocks that come in are born at once; the space needs a moment
      // to go dark behind them.
      await page.wait(120);
      await page.eval(FORM);
      await page.wait(550);
      const found = await page.eval(LINES);
      await page.eval(HIDE);
      await page.wait(60);
      const picture = await sharp(await page.screenshot())
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      await page.eval(`document.getElementById("verify-hide").remove()`);
      for (const line of found) {
        const ratio = contrastOf(line, picture);
        const known = lines.get(line.text);
        if (ratio !== null && !(known?.ratio < ratio))
          lines.set(line.text, { ...line, ratio, top });
      }
      if (top >= last) break;
    }
    const large = ({ size, weight }) =>
      size >= 24 || (size >= 18.66 && weight >= 700);
    const all = [...lines.values()];
    const under = all.filter((line) => line.ratio < (large(line) ? 3 : 4.5));
    check(
      `text stands out from the space behind it ${width}px ${route}`,
      all.length > 10 && under.length === 0,
      `${all.length} lines, lowest ${Math.min(...all.map((l) => l.ratio)).toFixed(1)}:1${under
        .slice(0, 4)
        .map(
          (l) => ` | "${l.text}" ${l.ratio.toFixed(1)} at ${Math.round(l.top)}`,
        )
        .join("")}`,
    );
  }
}
