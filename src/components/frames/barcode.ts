/*
  Decorative barcodes (T-012, КИБЕРСИСТЕМ references). Not a real
  symbology: the bars come from a hash of the text, so a file ID always
  draws the same code and two IDs never look alike. Pure functions, tested
  in barcode.test.ts.
*/

export type BarcodeBar = { x: number; width: number };

/** FNV-1a: a fast 32-bit hash of a string. */
function hash(text: string) {
  let value = 0x811c9dc5;
  for (const char of text) {
    value ^= char.codePointAt(0) ?? 0;
    value = Math.imul(value, 0x01000193) >>> 0;
  }
  return value;
}

/** mulberry32: a tiny seeded random generator, the same sequence per seed. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Bars for `text`, in whole units: guard bars at both ends, then `count`
 * bars one to three units wide with one- or two-unit gaps between them.
 */
export function barcodeBars(
  text: string,
  count = 24,
): { bars: BarcodeBar[]; width: number } {
  const random = seeded(hash(text));
  const bars: BarcodeBar[] = [];
  let x = 0;
  const bar = (width: number) => {
    bars.push({ x, width });
    x += width;
  };
  const gap = (width: number) => {
    x += width;
  };

  bar(1);
  gap(1);
  bar(1);
  gap(1);
  for (let index = 0; index < count; index++) {
    bar(1 + Math.floor(random() * 3));
    gap(1 + Math.floor(random() * 2));
  }
  bar(1);
  gap(1);
  bar(1);

  return { bars, width: x };
}
