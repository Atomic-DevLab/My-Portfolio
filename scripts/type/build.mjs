/*
  Builds the site's typeface files (D40): node scripts/type/build.mjs

  The typeface is Orbitron by Matt McInerney: the lettering of the owner's
  own sheets (AKIRA, Subject 25, Project Talos). SIL Open Font License,
  with a reserved name: a changed file may not be called Orbitron any more.
  So nothing here changes one. The website gets the original variable font,
  only packed as WOFF2, and everything else is read off it:

    orbitron.woff2         the site: one file, every weight from 400 to 900
    title-widths.json      how wide every capital of a title is, for fitting
                           titles to the page (src/lib/type-fit.ts)
    _og/fonts/             for the share images and icons: a plain TTF for
                           the small words, because Satori, which draws them,
                           reads neither WOFF2 nor variable fonts; and the
                           titles' letters as shapes, because it cannot ask a
                           font for its other letters either (see ALTERNATES)

  Run it only to change what is in them: the results are committed. It
  downloads the originals, or takes a folder with them.
*/
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as hb from "harfbuzzjs";
import { compress } from "wawoff2";

const HOME =
  "https://raw.githubusercontent.com/googlefonts/orbitron-vf/master/";
const folder = process.argv[2];

/** An original: from the folder given, or from its project's own pages. */
async function original(path) {
  if (folder) return readFileSync(join(folder, path.split("/").at(-1)));
  const answer = await fetch(HOME + encodeURI(path));
  if (!answer.ok) throw new Error(`${answer.status} for ${path}`);
  return Buffer.from(await answer.arrayBuffer());
}

const out = new URL("../../src/fonts/", import.meta.url);
const share = new URL("../../src/app/_og/fonts/", import.meta.url);
for (const place of [out, share]) mkdirSync(place, { recursive: true });
const write = (name, place, data) => {
  writeFileSync(new URL(name, place), data);
  console.log(name, data.length, "bytes");
};

const [variable, medium, licence] = await Promise.all([
  original("fonts/variable/Orbitron[wght].ttf"),
  original("fonts/ttf/Orbitron-Medium.ttf"),
  original("OFL.txt"),
]);

write("OFL.txt", out, licence);
write("orbitron.woff2", out, Buffer.from(await compress(variable)));
write("Orbitron-Medium.ttf", share, medium);

/* --- The titles' letters ----------------------------------------------- */

/** The heaviest cut, and in it the designer's own second drawing of three
 *  letters: an M on three legs, an arched N, a W like a box. A page's own
 *  title is set in them: src/lib/fonts.ts (`orbitronCut`). */
const WEIGHT = 900;
const ALTERNATES = "MNW";
const capitals = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-/.,:'’&!?"];

const face = new hb.Face(new hb.Blob(new Uint8Array(variable)));
const font = new hb.Font(face);
font.setVariations([new hb.Variation("wght", WEIGHT)]);
const unit = 1000 / face.upem;

function shape(text, alternate = false) {
  const buffer = new hb.Buffer();
  buffer.addText(text);
  buffer.guessSegmentProperties();
  hb.shape(font, buffer, alternate ? [new hb.Feature("salt", 1)] : []);
  return {
    glyph: buffer.getGlyphInfos()[0].codepoint,
    width: buffer
      .getGlyphPositions()
      .reduce((sum, { xAdvance }) => sum + xAdvance * unit, 0),
  };
}

/** In thousandths of a title's size: a letter's advance, and the empty space
 *  at its two ends. */
function measure({ glyph, width }) {
  const box = font.glyphExtents(glyph);
  const start = box.xBearing * unit;
  const end = width - start - box.width * unit;
  return [width, start, end].map(Math.round);
}

const letters = {};
const built = {};
const shapes = {};
for (const key of capitals) {
  const alternate = ALTERNATES.includes(key);
  letters[key] = measure(shape(key));
  if (alternate) built[key] = measure(shape(key, true));
  shapes[key] = font.glyphToPath(shape(key, alternate).glyph);
}
/** What two letters move together when they meet (kerning). */
const pairs = {};
for (const first of capitals)
  for (const second of capitals) {
    const kern =
      shape(first + second).width - shape(first).width - shape(second).width;
    if (Math.abs(kern) >= 1) pairs[first + second] = Math.round(kern);
  }

const table = { space: Math.round(shape(" ").width), letters, built, pairs };
write("title-widths.json", out, `${JSON.stringify(table)}\n`);
write(
  "title-shapes.json",
  share,
  `${JSON.stringify({ unitsPerEm: face.upem, shapes })}\n`,
);
console.log(Object.keys(pairs).length, "kerning pairs");
