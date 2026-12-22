/*
  Writes a font file from plain polygons (D38): the TrueType tables a
  browser asks for, packed as WOFF2. Node already carries Brotli, the only
  compression WOFF2 needs, so this takes no font library.

  Every glyph is `{ codes: number[], w, contours: [[x, y], ...][] }` with
  whole numbers, y growing upwards. The first contour of a polygon is its
  outline and the others are holes; `build.mjs` has already turned them
  the way TrueType fills them.
*/
import { brotliCompressSync, constants } from "node:zlib";

/** A growing buffer with the field sizes font tables are made of. */
class Bytes {
  parts = [];
  u8(...values) {
    for (const value of values) this.parts.push(value & 255);
    return this;
  }
  u16(...values) {
    for (const value of values) this.u8(value >> 8, value);
    return this;
  }
  u32(...values) {
    for (const value of values) this.u16(value >>> 16, value & 0xffff);
    return this;
  }
  ascii(text) {
    return this.u8(...Buffer.from(text, "latin1"));
  }
  get length() {
    return this.parts.length;
  }
  done() {
    return Buffer.from(this.parts);
  }
}

const bounds = (glyphs) => {
  const box = { x0: 0, y0: 0, x1: 0, y1: 0 };
  const points = glyphs.flatMap((glyph) => glyph.contours.flat());
  if (!points.length) return box;
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return {
    x0: Math.min(...xs),
    y0: Math.min(...ys),
    x1: Math.max(...xs),
    y1: Math.max(...ys),
  };
};

/** One glyph's outline, every point on the line, deltas packed. */
function outline(glyph) {
  if (!glyph.contours.length) return Buffer.alloc(0);
  const box = bounds([glyph]);
  const out = new Bytes().u16(
    glyph.contours.length,
    box.x0,
    box.y0,
    box.x1,
    box.y1,
  );
  let last = -1;
  for (const contour of glyph.contours) out.u16((last += contour.length));
  const program = glyph.program ?? [];
  out.u16(program.length).u8(...program);
  const flags = [];
  const xs = new Bytes();
  const ys = new Bytes();
  let [px, py] = [0, 0];
  for (const [x, y] of glyph.contours.flat()) {
    let flag = 1;
    const dx = x - px;
    const dy = y - py;
    if (dx === 0) flag |= 0x10;
    else if (Math.abs(dx) < 256) {
      flag |= 0x02 | (dx > 0 ? 0x10 : 0);
      xs.u8(Math.abs(dx));
    } else xs.u16(dx);
    if (dy === 0) flag |= 0x20;
    else if (Math.abs(dy) < 256) {
      flag |= 0x04 | (dy > 0 ? 0x20 : 0);
      ys.u8(Math.abs(dy));
    } else ys.u16(dy);
    flags.push(flag);
    [px, py] = [x, y];
  }
  out.u8(...flags, ...xs.parts, ...ys.parts);
  while (out.length % 4) out.u8(0);
  return out.done();
}

/** Characters to glyphs, as runs that grow together (format 4). */
function characterMap(glyphs) {
  const map = glyphs
    .flatMap((glyph, id) => glyph.codes.map((code) => [code, id]))
    .sort((a, b) => a[0] - b[0]);
  const runs = [];
  for (const [code, id] of map) {
    const run = runs.at(-1);
    if (run && code === run.end + 1 && id - code === run.delta) run.end = code;
    else runs.push({ start: code, end: code, delta: id - code });
  }
  runs.push({ start: 0xffff, end: 0xffff, delta: 1 });
  const n = runs.length;
  const power = Math.floor(Math.log2(n));
  const table = new Bytes().u16(4, 16 + n * 8, 0, n * 2);
  table.u16(2 ** power * 2, power, n * 2 - 2 ** power * 2);
  table.u16(...runs.map((run) => run.end), 0);
  table.u16(...runs.map((run) => run.start));
  table.u16(...runs.map((run) => run.delta & 0xffff));
  table.u16(...runs.map(() => 0));
  return new Bytes()
    .u16(0, 1, 3, 1)
    .u32(12)
    .u8(...table.parts)
    .done();
}

function names(font) {
  const { family, style, version, copyright } = font;
  const entries = [
    [0, copyright],
    [1, `${family} ${style}`],
    [2, "Regular"],
    [3, `${family} ${style} ${version}`],
    [4, `${family} ${style}`],
    [5, `Version ${version}`],
    [6, `${family}-${style}`.replace(/\s/g, "")],
    [16, family],
    [17, style],
  ];
  const head = new Bytes().u16(0, entries.length, 6 + entries.length * 12);
  const text = new Bytes();
  for (const [id, value] of entries) {
    head.u16(3, 1, 0x409, id, value.length * 2, text.length);
    for (const letter of value) text.u16(letter.charCodeAt(0));
  }
  return head.u8(...text.parts).done();
}

/** The tables of one weight, by tag. */
function tables(font) {
  const { glyphs, em, ascent, descent, cap, weight } = font;
  const outlines = glyphs.map(outline);
  const loca = new Bytes();
  let at = 0;
  for (const data of outlines) {
    loca.u32(at);
    at += data.length;
  }
  loca.u32(at);
  const box = bounds(glyphs);
  const boxes = glyphs.map((glyph) => bounds([glyph]));
  const widths = glyphs.map((glyph) => glyph.w);
  const codes = glyphs.flatMap((glyph) => glyph.codes).sort((a, b) => a - b);
  const count = (list) => Math.max(...list);

  return {
    cmap: characterMap(glyphs),
    head: new Bytes()
      .u16(1, 0)
      .u32(Math.round(+font.version * 65536), 0, 0x5f0f3cf5)
      .u16(0b1011, em)
      // Both dates are fixed, so the same letters give the same file.
      .u32(0, font.date, 0, font.date)
      .u16(box.x0, box.y0, box.x1, box.y1)
      .u16(0, 6, 2, 1, 0)
      .done(),
    hhea: new Bytes()
      .u16(1, 0, ascent, -descent, 0, count(widths))
      .u16(
        Math.min(...boxes.map((b) => b.x0)),
        Math.min(...glyphs.map((g, i) => g.w - boxes[i].x1)),
        box.x1,
      )
      .u16(1, 0, 0, 0, 0, 0, 0, 0, glyphs.length)
      .done(),
    hmtx: new Bytes()
      .u16(...glyphs.flatMap((glyph, i) => [glyph.w, boxes[i].x0]))
      .done(),
    maxp: new Bytes()
      .u32(0x10000)
      .u16(
        glyphs.length,
        count(glyphs.map((g) => g.contours.flat().length)),
        count(glyphs.map((g) => g.contours.length)),
        0,
        0,
      )
      .u16(1, 0, font.storage ?? 0, 0, 0, 256)
      .u16(count(glyphs.map((g) => g.program?.length ?? 0)), 0, 0)
      .done(),
    name: names(font),
    "OS/2": new Bytes()
      .u16(4)
      .u16(Math.round(widths.reduce((a, b) => a + b) / widths.length))
      .u16(weight, 7, 0)
      .u16(650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0)
      .u8(...Array(10).fill(0))
      .u32(3, 0, 0, 0)
      .ascii("NONE")
      // Regular, and "use these line metrics everywhere".
      .u16(0b11000000, codes[0], Math.min(codes.at(-1), 0xffff))
      .u16(ascent, -descent, 0, ascent, descent)
      .u32(1, 0)
      .u16(cap, cap, 0, 32, 1)
      .done(),
    post: new Bytes().u32(0x30000, 0).u16(-100, 50).u32(0, 0, 0, 0, 0).done(),
    ...(font.cvt ? { "cvt ": new Bytes().u16(...font.cvt).done() } : {}),
    ...(font.prep ? { prep: new Bytes().u8(...font.prep).done() } : {}),
    // Smooth both ways at every size.
    gasp: new Bytes().u16(1, 1, 0xffff, 0xf).done(),
    glyf: Buffer.concat(outlines),
    loca: loca.done(),
  };
}

const checksum = (data) => {
  const padded = Buffer.concat([
    data,
    Buffer.alloc((4 - (data.length % 4)) % 4),
  ]);
  let sum = 0;
  for (let i = 0; i < padded.length; i += 4)
    sum = (sum + padded.readUInt32BE(i)) >>> 0;
  return sum;
};

/** The plain font file: for drawing outside the browser (share images). */
export function ttf(font) {
  const all = Object.entries(tables(font)).sort(([a], [b]) => (a < b ? -1 : 1));
  const power = Math.floor(Math.log2(all.length));
  const head = new Bytes()
    .u32(0x10000)
    .u16(all.length, 2 ** power * 16, power, (all.length - 2 ** power) * 16);
  let at = 12 + all.length * 16;
  const bodies = [];
  for (const [tag, data] of all) {
    head.ascii(tag).u32(checksum(data), at, data.length);
    const padded = Buffer.alloc(Math.ceil(data.length / 4) * 4);
    data.copy(padded);
    bodies.push(padded);
    at += padded.length;
  }
  const file = Buffer.concat([head.done(), ...bodies]);
  const headAt = 12 + all.findIndex(([tag]) => tag === "head") * 16;
  const adjust = (0xb1b0afba - checksum(file)) >>> 0;
  file.writeUInt32BE(adjust, file.readUInt32BE(headAt + 8) + 8);
  return file;
}

const KNOWN = [
  "cmap",
  "head",
  "hhea",
  "hmtx",
  "maxp",
  "name",
  "OS/2",
  "post",
  "cvt ",
  "fpgm",
  "glyf",
  "loca",
  "prep",
  "CFF ",
  "VORG",
  "EBDT",
  "EBLC",
  "gasp",
];

const base128 = (value) => {
  const bytes = [value & 127];
  while ((value >>>= 7)) bytes.unshift((value & 127) | 128);
  return bytes;
};

export function woff2(font) {
  const all = Object.entries(tables(font)).sort(
    ([a], [b]) => KNOWN.indexOf(a) - KNOWN.indexOf(b),
  );
  const directory = new Bytes();
  for (const [tag, data] of all) {
    // glyf and loca are sent as they are: "transform 3" in the format.
    const plain = tag === "glyf" || tag === "loca" ? 3 << 6 : 0;
    directory.u8(KNOWN.indexOf(tag) | plain, ...base128(data.length));
  }
  const body = brotliCompressSync(Buffer.concat(all.map(([, data]) => data)), {
    params: {
      [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_FONT,
      [constants.BROTLI_PARAM_QUALITY]: 11,
      [constants.BROTLI_PARAM_LGWIN]: 22,
    },
  });
  const length = 48 + directory.length + body.length;
  const padded = Math.ceil(length / 4) * 4;
  const plainSize =
    12 +
    all.length * 16 +
    all.reduce((sum, [, data]) => sum + Math.ceil(data.length / 4) * 4, 0);
  const head = new Bytes()
    .ascii("wOF2")
    .u32(0x10000, padded)
    .u16(all.length, 0)
    .u32(plainSize, body.length)
    .u16(1, 0)
    .u32(0, 0, 0, 0, 0);
  return Buffer.concat([
    head.done(),
    directory.done(),
    body,
    Buffer.alloc(padded - length),
  ]);
}
