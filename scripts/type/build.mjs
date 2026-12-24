/*
  Builds the site's typeface files (D42): node scripts/type/build.mjs

  Two typefaces, both under the SIL Open Font License:

    Jura by Daniel Johnson: thin capitals for titles, and all sentences.
      The licence reserves no name, so the file may be cut down: the site
      gets the Latin letters only, every weight from 300 to 700.
    Orbitron by Matt McInerney: labels, buttons, figures and the MA mark.
      Its name is reserved: a changed file may not be called Orbitron any
      more. So the site gets the original, only packed as WOFF2.

  Everything else is read off them:

    title.woff2, orbitron.woff2   the site's two files (src/lib/fonts.ts)
    title-widths.json      how wide every capital of a title is, for fitting
                           titles to the page (src/lib/type-fit.ts)
    _og/fonts/             for the share images and icons: plain TTFs for the
                           small words, because Satori, which draws them,
                           reads neither WOFF2 nor variable fonts; and the
                           letters of the titles and of the mark as shapes

  Run it only to change what is in them: the results are committed. It
  downloads the originals, or takes a folder with them (Jura[wght].ttf,
  Orbitron[wght].ttf, Orbitron-Medium.ttf, and the two licences as
  OFL-Jura.txt and OFL-Orbitron.txt).
*/
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import * as hb from "harfbuzzjs";
import { compress } from "wawoff2";

const RAW = "https://raw.githubusercontent.com/";
const SOURCES = {
  "Jura[wght].ttf": "google/fonts/main/ofl/jura/Jura[wght].ttf",
  "OFL-Jura.txt": "google/fonts/main/ofl/jura/OFL.txt",
  "Orbitron[wght].ttf":
    "googlefonts/orbitron-vf/master/fonts/variable/Orbitron[wght].ttf",
  "Orbitron-Medium.ttf":
    "googlefonts/orbitron-vf/master/fonts/ttf/Orbitron-Medium.ttf",
  "OFL-Orbitron.txt": "googlefonts/orbitron-vf/master/OFL.txt",
};
const folder = process.argv[2];

/** An original: from the folder given, or from its project's own pages. */
async function original(name) {
  if (folder) return readFileSync(join(folder, name));
  const answer = await fetch(RAW + encodeURI(SOURCES[name]));
  if (!answer.ok) throw new Error(`${answer.status} for ${name}`);
  return Buffer.from(await answer.arrayBuffer());
}

const out = new URL("../../src/fonts/", import.meta.url);
const share = new URL("../../src/app/_og/fonts/", import.meta.url);
for (const place of [out, share]) mkdirSync(place, { recursive: true });
const write = (name, place, data) => {
  writeFileSync(new URL(name, place), data);
  console.log(name, data.length, "bytes");
};

const [jura, juraLicence, orbitron, medium, orbitronLicence] =
  await Promise.all(
    [
      "Jura[wght].ttf",
      "OFL-Jura.txt",
      "Orbitron[wght].ttf",
      "Orbitron-Medium.ttf",
      "OFL-Orbitron.txt",
    ].map(original),
  );

/* --- The site's own files ---------------------------------------------- */

/** What Google's "latin" file of a typeface holds, and arrows. */
const LATIN = [
  [0x20, 0x7e],
  [0xa0, 0xff],
  [0x131, 0x131],
  [0x152, 0x153],
  [0x2bb, 0x2bc],
  [0x2c6, 0x2c6],
  [0x2da, 0x2da],
  [0x2dc, 0x2dc],
  [0x2000, 0x206f],
  [0x20ac, 0x20ac],
  [0x2122, 0x2122],
  [0x2190, 0x2193],
  [0x2212, 0x2212],
];

/** The typeface with these letters alone, in every weight or in one
 *  (HarfBuzz's own cutter, which its package brings along but gives no
 *  JavaScript for). */
async function cutDown(data, ranges, weight) {
  const file = createRequire(import.meta.url)
    .resolve("harfbuzzjs")
    .replace(/[^\\/]+$/, "harfbuzz-subset.wasm");
  const { instance } = await WebAssembly.instantiate(readFileSync(file));
  const h = instance.exports;
  const start = h.malloc(data.length);
  new Uint8Array(h.memory.buffer).set(data, start);
  const face = h.hb_face_create(
    h.hb_blob_create(start, data.length, 2, 0, 0),
    0,
  );
  const input = h.hb_subset_input_create_or_fail();
  const wanted = h.hb_subset_input_unicode_set(input);
  for (const [from, to] of ranges)
    for (let code = from; code <= to; code++) h.hb_set_add(wanted, code);
  // "wght" as the number the font file has for it.
  if (weight)
    h.hb_subset_input_pin_axis_location(input, face, 0x77676874, weight);
  const result = h.hb_subset_or_fail(face, input);
  if (!result) throw new Error("the typeface could not be cut down");
  const blob = h.hb_face_reference_blob(result);
  const at = h.hb_blob_get_data(blob, 0);
  const length = h.hb_blob_get_length(blob);
  return Buffer.from(h.memory.buffer.slice(at, at + length));
}

const letters = await cutDown(jura, LATIN);
write("OFL-Jura.txt", out, juraLicence);
write("OFL-Orbitron.txt", out, orbitronLicence);
write("title.woff2", out, Buffer.from(await compress(letters)));
write("orbitron.woff2", out, Buffer.from(await compress(orbitron)));
write("Orbitron-Medium.ttf", share, medium);
write("Jura-Medium.ttf", share, await cutDown(jura, LATIN, 500));

/* --- The capitals, measured and drawn ---------------------------------- */

const CAPITALS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-/.,:'’&!?"];

/** One weight of a typeface, ready to be measured. */
function cut(data, weight, features = {}) {
  const face = new hb.Face(new hb.Blob(new Uint8Array(data)));
  const font = new hb.Font(face);
  font.setVariations([new hb.Variation("wght", weight)]);
  const unit = 1000 / face.upem;

  const shape = (text) => {
    const buffer = new hb.Buffer();
    buffer.addText(text);
    buffer.guessSegmentProperties();
    const wanted = Object.entries(features)
      .filter(([, keys]) => keys.includes(text))
      .map(([feature]) => new hb.Feature(feature, 1));
    hb.shape(font, buffer, wanted);
    return {
      glyph: buffer.getGlyphInfos()[0].codepoint,
      width: buffer
        .getGlyphPositions()
        .reduce((sum, { xAdvance }) => sum + xAdvance * unit, 0),
    };
  };
  return {
    unitsPerEm: face.upem,
    width: (text) => shape(text).width,
    draw: (key) => font.glyphToPath(shape(key).glyph),
    /** In thousandths of the size: a letter's advance, and the empty space
     *  at its two ends. */
    measure(key) {
      const { glyph, width } = shape(key);
      const box = font.glyphExtents(glyph);
      const start = box.xBearing * unit;
      const end = width - start - box.width * unit;
      return [width, start, end].map(Math.round);
    },
  };
}
const each = (of) => Object.fromEntries(CAPITALS.map((key) => [key, of(key)]));

/** As the pages set a title (globals.css: --title-weight, --title-track). */
const title = cut(jura, 300);
const TRACK = 120;
/** The mark: the heaviest cut, and in it the designer's second drawing of
 *  three letters, an M on three legs among them (fonts.ts, `orbitronCut`). */
const mark = cut(orbitron, 900, { salt: "MNW" });

/** What two letters of a title move together when they meet (kerning). */
const pairs = {};
for (const first of CAPITALS)
  for (const second of CAPITALS) {
    const kern =
      title.width(first + second) - title.width(first) - title.width(second);
    if (Math.abs(kern) >= 1) pairs[first + second] = Math.round(kern);
  }

const json = (data) => `${JSON.stringify(data)}\n`;
write(
  "title-widths.json",
  out,
  json({
    track: TRACK,
    space: Math.round(title.width(" ")),
    letters: each(title.measure),
    pairs,
  }),
);
write(
  "shapes.json",
  share,
  json({
    title: { unitsPerEm: title.unitsPerEm, paths: each(title.draw) },
    mark: {
      unitsPerEm: mark.unitsPerEm,
      paths: each(mark.draw),
      widths: each(mark.measure),
    },
  }),
);
console.log(Object.keys(pairs).length, "kerning pairs");
