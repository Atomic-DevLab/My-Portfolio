/*
  Builds the site's typeface (D38): node scripts/type/build.mjs

  glyphs.mjs draws the letters, weights.mjs holds the numbers of each cut,
  font.mjs writes the files: the site's own (src/fonts), and those the
  share images are set in (src/app/_og), which need the older TTF format.
  Run it after changing any of them; the results are committed, so a normal
  build does not need this.
*/
import { mkdirSync, writeFileSync } from "node:fs";
import { CAP, letters } from "./glyphs.mjs";
import { ttf, woff2 } from "./font.mjs";
import { WEIGHTS } from "./weights.mjs";

const out = new URL("../../src/fonts/", import.meta.url);
const share = new URL("../../src/app/_og/fonts/", import.meta.url);
mkdirSync(out, { recursive: true });
mkdirSync(share, { recursive: true });

const area = (ring) =>
  ring.reduce((sum, [x, y], i) => {
    const [nx, ny] = ring[(i + 1) % ring.length];
    return sum + x * ny - nx * y;
  }, 0) / 2;

const same = (a, b) => a[0] === b[0] && a[1] === b[1];

/** Whole numbers, no doubled points, no points on a straight line. */
function clean(ring) {
  let points = ring
    .map((point) => point.map((value) => Math.round(value)))
    // Doubles go first: next to its double, a corner looks straight.
    .filter((point, i, all) => !same(point, all.at(i - 1)));
  for (let before = -1; before !== points.length;) {
    before = points.length;
    points = points.filter(([x, y], i, all) => {
      const [px, py] = all.at(i - 1);
      const [nx, ny] = all[(i + 1) % all.length];
      return (x - px) * (ny - y) !== (y - py) * (nx - x);
    });
  }
  return points;
}

/** TrueType fills what lies to the right of a line: outlines run clockwise. */
const contours = (glyph) =>
  glyph.flatMap((polygon) =>
    polygon
      .map((ring, i) => {
        const points = clean(ring);
        const clockwise = area(points) < 0;
        return clockwise === (i === 0) ? points : points.reverse();
      })
      .filter((points) => points.length > 2),
  );

const CSS_WEIGHT = { light: 300, medium: 500, heavy: 900 };

for (const [name, numbers] of Object.entries(WEIGHTS)) {
  const drawn = letters(numbers);
  const box = { x0: 60, x1: numbers.W * 0.7 };
  const glyphs = [
    // What a missing character shows: an empty frame.
    {
      codes: [],
      w: Math.round(numbers.W * 0.7 + 60),
      contours: [
        [
          [box.x0, 0],
          [box.x0, CAP],
          [box.x1, CAP],
          [box.x1, 0],
        ],
        [
          [box.x0 + 40, 40],
          [box.x1 - 40, 40],
          [box.x1 - 40, CAP - 40],
          [box.x0 + 40, CAP - 40],
        ],
      ],
    },
    ...Object.entries(drawn)
      .map(([key, { w, shape }]) => {
        const code = key.codePointAt(0);
        const small = /[A-Z]/.test(key) ? [code + 32] : [];
        return {
          codes: [code, ...small],
          w: Math.round(w),
          contours: contours(shape),
        };
      })
      .sort((a, b) => a.codes[0] - b.codes[0]),
  ];
  const font = {
    glyphs,
    em: 1000,
    // Capitals sit exactly in the middle of their line.
    ascent: 900,
    descent: 200,
    cap: CAP,
    weight: CSS_WEIGHT[name],
    family: "Dossier",
    style: name[0].toUpperCase() + name.slice(1),
    version: "1.0",
    copyright: "Drawn in code for the portfolio of Muhammad Abdullah, 2026.",
    date: 3_880_000_000,
  };
  const file = woff2(font);
  writeFileSync(new URL(`dossier-${name}.woff2`, out), file);
  if (name !== "medium")
    writeFileSync(new URL(`Dossier-${font.style}.ttf`, share), ttf(font));
  if (name === "heavy") {
    // How wide each letter is: titles are fitted with it (type-fit.ts).
    const widths = Object.fromEntries(
      Object.entries(drawn).map(([key, { w }]) => [key, Math.round(w)]),
    );
    writeFileSync(
      new URL("dossier-heavy.json", out),
      `${JSON.stringify(widths, null, 2)}\n`,
    );
  }
  console.log(name, glyphs.length, "glyphs", file.length, "bytes");
}
