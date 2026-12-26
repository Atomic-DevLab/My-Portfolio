/*
  What the picture for a website audit is made of (stills.mjs, D43): the
  site's own page, looked through. Left of a red line it is the page as
  anyone sees it; right of the line it is how it is built: the head as the
  mesh it is, the name as an outline, and the box and the size of every part.

  Every number in it is measured: the sizes and the contrast on the page, as
  the picture is taken, and the scores by Lighthouse.
*/
import { createRequire } from "node:module";

const sharp = createRequire(import.meta.url)("sharp");

/**
 * The live home page, by Lighthouse 13.9.1 on its desktop setting, on
 * 2026-12-25: the middle one of three runs (98, 99, 99 for performance; 100,
 * 96, 96 for accessibility, where it sometimes looks while the header still
 * fades in). Measure again before using them in another picture.
 */
export const SCORES = [
  ["PERFORMANCE", 99],
  ["ACCESSIBILITY", 96],
  ["BEST PRACTICES", 100],
  ["SEO", 100],
];

/** Runs before the page's own code: the head is drawn as the edges of its
 *  triangles, and only the ones that face the camera. */
export const mesh = `{
  const P = WebGL2RenderingContext.prototype;
  const { drawElements, shaderSource } = P;
  P.shaderSource = function (shader, source) {
    shaderSource.call(this, shader, source.includes("uSkin")
      ? source.replace("color = vec4(c, 1.);", "color = vec4(c * 1.1 + vec3(.2, .2, .205), 1.);")
      : source);
  };
  let edges;
  P.drawElements = function (mode, count, type, at) {
    if (count < 5e4) return drawElements.call(this, mode, count, type, at);
    const own = this.getParameter(this.ELEMENT_ARRAY_BUFFER_BINDING);
    if (!edges) {
      const all = new Uint16Array(count);
      this.getBufferSubData(this.ELEMENT_ARRAY_BUFFER, 0, all);
      const seen = new Set();
      const list = [];
      for (let i = 0; i < count; i++) {
        const a = all[i], b = all[i % 3 === 2 ? i - 2 : i + 1];
        const key = Math.min(a, b) * 65536 + Math.max(a, b);
        if (!seen.has(key)) list.push(a, b);
        seen.add(key);
      }
      edges = { buffer: this.createBuffer(), count: list.length };
      this.bindBuffer(this.ELEMENT_ARRAY_BUFFER, edges.buffer);
      this.bufferData(this.ELEMENT_ARRAY_BUFFER, new Uint16Array(list), this.STATIC_DRAW);
      this.bindBuffer(this.ELEMENT_ARRAY_BUFFER, own);
    }
    this.colorMask(false, false, false, false);
    this.enable(this.POLYGON_OFFSET_FILL);
    this.polygonOffset(1.5, 4);
    drawElements.call(this, mode, count, type, at);
    this.disable(this.POLYGON_OFFSET_FILL);
    this.colorMask(true, true, true, true);
    this.bindBuffer(this.ELEMENT_ARRAY_BUFFER, edges.buffer);
    drawElements.call(this, this.LINES, edges.count, type, 0);
    this.bindBuffer(this.ELEMENT_ARRAY_BUFFER, own);
  };
}`;

/** Runs in the page: its words as outlines, and a box around every part. */
export function plan() {
  const style = document.createElement("style");
  style.textContent = `
    header, header *, main * { background: none !important; box-shadow: none !important }
    h1, h1 * { color: transparent !important; -webkit-text-stroke: 1.4px #ecebe7 }
    :not(h1, h1 *) { color: #77777b !important }`;
  document.head.append(style);

  const light = (color) => {
    const [r, g, b] = color
      .match(/[\d.]+/g)
      .slice(0, 3)
      .map((one) => one / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const token = (name) => {
    const probe = document.body.appendChild(document.createElement("i"));
    probe.style.cssText = `background-color: var(--color-${name}) !important`;
    const { backgroundColor } = getComputedStyle(probe);
    probe.remove();
    return backgroundColor;
  };
  const contrast =
    (light(token("bone")) + 0.05) / (light(token("void")) + 0.05);

  const family = getComputedStyle(document.documentElement).getPropertyValue(
    "--font-orbitron",
  );
  const parts = [];
  const box = (r, ink, label, under) => {
    if (r.width < 4 || r.height < 4 || r.top > innerHeight) return;
    parts.push(
      `<rect x="${r.left}" y="${r.top}" width="${r.width}" height="${r.height}" stroke="${ink}"/>`,
      ...[
        [r.left, r.top],
        [r.right, r.top],
        [r.left, r.bottom],
        [r.right, r.bottom],
      ].map(
        ([x, y]) =>
          `<rect x="${x - 2.5}" y="${y - 2.5}" width="5" height="5" fill="${ink}"/>`,
      ),
    );
    if (label)
      parts.push(
        `<text x="${r.right}" y="${under ? r.bottom + 27 : r.top - 12}" text-anchor="end">${label}</text>`,
      );
  };
  const grown = (r, by) =>
    new DOMRect(r.x - by, r.y - by, r.width + by * 2, r.height + by * 2);
  const seen = (it) => it.checkVisibility({ opacityProperty: true });

  const title = document.querySelector("h1").getBoundingClientRect();
  box(
    grown(title, 7),
    "#ecebe7",
    `H1 &#160; CONTRAST ${contrast.toFixed(1)}:1`,
  );
  for (const link of document.querySelectorAll("header a, main a")) {
    if (!seen(link)) continue;
    const r = link.getBoundingClientRect();
    const large = link.closest("main") && r.height > 40;
    const size = `${Math.round(r.width)} × ${Math.round(r.height)} PX`;
    box(r, large ? "#ecebe7" : "#6b6b6f", large && size, true);
  }
  // Every other line of words.
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const { parentElement: it } = walk.currentNode;
    if (!walk.currentNode.data.trim() || !seen(it)) continue;
    if (it.closest("h1, a, script, style, .sr-only")) continue;
    // Not the ones the page keeps ready for its next scene cut.
    if (!it.closest("header, main")) continue;
    const range = document.createRange();
    range.selectNodeContents(walk.currentNode);
    for (const r of range.getClientRects()) box(grown(r, 3), "#4a4a4d");
  }
  document.body.insertAdjacentHTML(
    "beforeend",
    `<svg style="position:fixed;inset:0;width:100%;height:100%;z-index:999;overflow:visible" fill="none" stroke-width="1">
      <style>text { font: 500 15px ${family}; letter-spacing: .1em; fill: #ecebe7 }</style>
      ${parts.join("")}
    </svg>`,
  );
}

/** The two halves as one picture, with the red line between them. */
export async function split(page, inside, share) {
  const { width: w, height: h } = await sharp(page).metadata();
  const x = Math.round(w * share);
  const right = await sharp(inside)
    .resize(w, h, { kernel: "lanczos3" })
    .extract({ left: x, top: 0, width: w - x, height: h })
    .toBuffer();
  const line =
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><linearGradient id="g">
      <stop offset="0" stop-color="#e5322d" stop-opacity="0"/>
      <stop offset=".6" stop-color="#e5322d" stop-opacity=".04"/>
      <stop offset="1" stop-color="#e5322d" stop-opacity=".2"/>
    </linearGradient></defs>
    <rect x="${x - w * 0.05}" width="${w * 0.05}" height="${h}" fill="url(#g)"/>
    <rect x="${x - w * 0.0013}" width="${w * 0.0026}" height="${h}" fill="#ff3a33"/>
  </svg>`);
  return sharp(page)
    .composite([{ input: right, left: x, top: 0 }, { input: line }])
    .png({ compressionLevel: 3 })
    .toBuffer();
}

/** Runs in a page of the site, for its typeface: the scores as dials. */
export function dials(scores, note) {
  const root = getComputedStyle(document.documentElement);
  const orbitron = root.getPropertyValue("--font-orbitron");
  const [R, X, Y] = [128, 380, 386];
  const at = (r, turn) =>
    [Math.sin(turn * 2 * Math.PI) * r, -Math.cos(turn * 2 * Math.PI) * r].join(
      " ",
    );
  const one = ([name, score], i) => {
    const part = Math.min(score / 100, 0.9999);
    const ticks = Array.from({ length: 60 }, (_, k) => {
      const long = k % 15 === 0;
      return `M${at(R + 10, k / 60)}L${at(R + (long ? 24 : 16), k / 60)}`;
    }).join("");
    return `<g transform="translate(${190 + (i % 2) * X} ${230 + Math.floor(i / 2) * Y})">
      <circle r="${R - 6}" stroke="#2e2e31" stroke-width="12"/>
      <path d="M${at(R - 6, 0)}A${R - 6} ${R - 6} 0 ${part > 0.5 ? 1 : 0} 1 ${at(R - 6, part)}" stroke="#ecebe7" stroke-width="12"/>
      <path d="${ticks}" stroke="#6b6b6f" stroke-width="2"/>
      <text y="29" font-size="${score > 99 ? 76 : 84}" fill="#ecebe7">${score}</text>
      <text y="194" font-size="28" letter-spacing="1.6" fill="#bdbdbf">${name}</text>
    </g>`;
  };
  document.body.innerHTML = `<svg style="position:fixed;inset:0;width:760px;height:830px" viewBox="0 0 760 830" fill="none" font-family='${orbitron}' font-weight="500" text-anchor="middle">
    <text x="380" y="26" font-size="24" letter-spacing="3" fill="#8b8b8e">${note}</text>
    ${scores.map(one).join("")}
  </svg>`;
  for (const { style } of [document.documentElement, document.body])
    style.setProperty("background", "none", "important");
}
