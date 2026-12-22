/*
  The letters of "Dossier", the site's own typeface (D38), as shapes.

  One rule makes the family: every letter is cut top left and bottom
  right, like the site's frames, and where two strokes meet at 45 degrees
  the heavy cut leaves a seam, like two plates of armour. Everything is
  straight lines, so the letters are plain polygons that are joined, cut
  and intersected; a weight is only a set of numbers (weights.mjs).

  y grows upwards, 0 is the baseline and 700 the height of a capital.
  There is no lowercase: small letters show the capitals (build.mjs).
*/
import clipping from "polygon-clipping";

const { union, difference, intersection } = clipping;

export const CAP = 700;
const DIAGONAL = Math.SQRT2;
/** Longer than any glyph: for lines that run through all of it. */
const FAR = 4000;

export const shape = (...points) => [[points]];

/** A box whose corners can be cut at 45 degrees. */
export function plate(x0, y0, x1, y1, { tl = 0, tr = 0, br = 0, bl = 0 } = {}) {
  const points = [[x0, y1 - tl]];
  if (tl) points.push([x0 + tl, y1]);
  points.push([x1 - tr, y1]);
  if (tr) points.push([x1, y1 - tr]);
  points.push([x1, y0 + br]);
  if (br) points.push([x1 - br, y0]);
  points.push([x0 + bl, y0]);
  if (bl) points.push([x0, y0 + bl]);
  return shape(...points);
}

/** An endless 45-degree band, `wide` across at height y: / rises, \ falls. */
export const rise = (x, y, wide) =>
  shape(
    [x - FAR, y - FAR],
    [x + wide - FAR, y - FAR],
    [x + wide + FAR, y + FAR],
    [x + FAR, y + FAR],
  );
export const fall = (x, y, wide) =>
  shape(
    [x - FAR, y + FAR],
    [x + wide - FAR, y + FAR],
    [x + wide + FAR, y - FAR],
    [x + FAR, y - FAR],
  );

export const join = (...parts) => union(...parts.filter(Boolean));
export const cut = (from, ...parts) =>
  difference(from, ...parts.filter(Boolean));
export const inside = (...parts) => intersection(...parts);

const each = (glyph, move) =>
  glyph.map((polygon) => polygon.map((ring) => ring.map(move)));
const moved = (glyph, dx, dy = 0) => each(glyph, ([x, y]) => [x + dx, y + dy]);
/** Half a turn: a 6 is a 9, an M is a W. */
const spun = (glyph, w) => each(glyph, ([x, y]) => [w - x, CAP - y]);
const flipped = (glyph, w) => each(glyph, ([x, y]) => [w - x, y]);

/**
 * All glyphs of one weight: `{ [character]: { w, shape } }`.
 *
 * V  a stem's width           B  a bar's height
 * K  the big corner cut       c  the small one
 * G  the seam between plates  W  a normal letter's width
 * side  the space at each side of a letter
 * even  figures share one width, so numbers that change don't jump
 */
export function letters({ V, B, K, c, G, W, side, even }) {
  const H = CAP;
  const m = H / 2;
  /** The middle bar is a little lighter than the outer ones. */
  const M = B * 0.92;
  /** The inner corner's cut that keeps a stroke even around an outer cut. */
  const inner = (k) => Math.max(0, k + DIAGONAL * ((V + B) / 2) - (V + B));
  const n = inner(K);
  /** The two openings of an E, an S or a B. */
  const lo = [B, m - M / 2];
  const hi = [m + M / 2, H - B];
  const gap = G * DIAGONAL;

  const glyphs = {};
  const add = (key, w, s, left = side, right = left) => {
    glyphs[key] = { w: w + left + right, shape: moved(s, left) };
  };

  /* ---- Letters ---- */
  const ring = (w) =>
    cut(
      plate(0, 0, w, H, { tl: K, br: K }),
      plate(V, B, w - V, H - B, { tl: n, br: n }),
    );
  add("O", W, ring(W));
  add(
    "D",
    W,
    cut(
      plate(0, 0, W, H, { tr: K, br: K }),
      plate(V, B, W - V, H - B, { tr: n, br: n }),
    ),
  );
  {
    const w = W * 0.96;
    add(
      "C",
      w,
      cut(
        plate(0, 0, w, H, { tl: K, br: c }),
        plate(V, B, w + 9, H - B, { tl: n }),
      ),
    );
  }
  {
    // A C whose foot comes back up and points inwards.
    const spur = [m - M * 0.5, m + M * 0.5];
    const reach = (W - 2 * V) * 0.32;
    add(
      "G",
      W,
      join(
        cut(ring(W), plate(W - V - 1, spur[1], W + 9, H - B)),
        plate(W - V - reach, spur[0], W - V + 1, spur[1]),
      ),
    );
  }
  {
    const w = W * 0.9;
    const short = V * 0.5;
    const e = cut(
      plate(0, 0, w, H, { tl: c, br: c }),
      plate(V, lo[0], w + 9, lo[1]),
      plate(V, hi[0], w + 9, hi[1]),
      plate(w - short, lo[1] - 1, w + 9, hi[0] + 1),
    );
    add("E", w, e);
    const f = w * 0.97;
    add(
      "F",
      f,
      cut(
        plate(0, 0, f, H, { tl: c }),
        plate(V, -9, f + 9, lo[1]),
        plate(V, hi[0], f + 9, hi[1]),
        plate(f - short * 1.15, lo[1] - 1, f + 9, hi[0] + 1),
      ),
    );
  }
  {
    // The bar meets the right stem a seam away from it.
    const bar = [m - M / 2, m + M / 2];
    const h = join(
      plate(0, 0, V, H, { tl: c }),
      plate(W - V, 0, W, H, { br: c }),
      plate(V - 1, bar[0], W - V + 1, bar[1]),
    );
    add(
      "H",
      W,
      G
        ? cut(
            h,
            inside(
              rise(W - V - M - gap, bar[0], gap),
              plate(V, bar[0] - 9, W - V, bar[1] + 9),
            ),
          )
        : h,
    );
  }
  {
    // An open plate, with the H's bar set lower.
    const bar = [H * 0.24, H * 0.24 + M];
    const a = join(
      cut(plate(0, 0, W, H, { tl: K }), plate(V, -9, W - V, H - B, { tl: n })),
      plate(V - 1, bar[0], W - V + 1, bar[1]),
    );
    add(
      "A",
      W,
      G
        ? cut(
            a,
            inside(
              rise(W - V - M - gap, bar[0], gap),
              plate(V, bar[0] - 1, W - V, bar[1] + 1),
            ),
          )
        : a,
    );
  }
  add("I", V, plate(0, 0, V, H, { tl: c * 0.8, br: c * 0.8 }));
  {
    const w = W * 0.86;
    add(
      "J",
      w,
      cut(
        plate(0, 0, w, H, { br: K }),
        plate(V, B, w - V, H + 9, { br: n }),
        plate(-9, B + V * 0.55, w - V, H + 9),
      ),
    );
  }
  {
    // Two arms from one point, a seam away from the stem.
    const x = V + G;
    const T = V * 1.36;
    const start = x - T * 0.5 + 6;
    const w = x + m + T * 0.5 + 6;
    add(
      "K",
      w,
      join(
        plate(0, 0, V, H, { tl: c }),
        inside(rise(start, m, T), plate(x, m, w + 200, H)),
        inside(fall(start, m, T), plate(x, 0, w + 200, m + 0.01)),
        plate(x, m - T * 0.36, x + T * 0.4, m + T * 0.36),
        G ? null : plate(V - 1, m - B / 2, V + 40, m + B / 2),
      ),
      side,
      side * 0.5,
    );
  }
  {
    const w = W * 0.84;
    add(
      "L",
      w,
      cut(plate(0, 0, w, H, { tl: c, br: c }), plate(V, B, w + 9, H + 9)),
      side,
      side * 0.7,
    );
  }
  {
    const w = W * 1.22;
    const slot = (w - 3 * V) / 2;
    const em = cut(
      plate(0, 0, w, H, { tl: K }),
      plate(V, -9, V + slot, H - B, { tl: n }),
      plate(w - V - slot, -9, w - V, H - B),
      plate(V + slot - 1, -9, w - V - slot + 1, H * 0.3),
      shape([w / 2 - B, H + 1], [w / 2 + B, H + 1], [w / 2, H - B + 1]),
    );
    add("M", w, em);
    add("W", w, spun(em, w));
  }
  {
    // One falling plate between two stems.
    const w = W * 1.02;
    const T = V * DIAGONAL;
    const band = w / 2 - T / 2;
    const s = join(
      plate(0, 0, V, H),
      plate(w - V, 0, w, H),
      inside(fall(band, m, T), plate(0, 0, w, H)),
    );
    add(
      "N",
      w,
      inside(
        G
          ? cut(
              s,
              inside(fall(band - gap, m, gap), plate(-9, 0, V + 1, H)),
              inside(fall(band + T, m, gap), plate(w - V - 1, 0, w + 9, H)),
            )
          : s,
        plate(0, 0, w, H, { tl: c, br: c }),
      ),
    );
  }
  const bowl = (w) => {
    const y = H * 0.32;
    return cut(
      join(plate(0, y, w, H, { tl: c, br: K }), plate(0, 0, V, H * 0.6)),
      plate(V, y + B, w - V, H - B, { br: n * 0.6 }),
    );
  };
  add("P", W * 0.95, bowl(W * 0.95), side, side * 0.7);
  {
    const w = W * 0.98;
    const T = V * DIAGONAL;
    add(
      "R",
      w,
      join(
        bowl(w),
        inside(fall(w - T, 0, T), plate(V, 0, w, H * 0.32 - (G || -2))),
      ),
    );
  }
  {
    // An O whose corner has come loose.
    const k = K * 0.95;
    add(
      "Q",
      W,
      join(
        cut(
          plate(0, 0, W, H, { tl: K, br: k + (G || 24) * DIAGONAL }),
          plate(V, B, W - V, H - B, { tl: n, br: n }),
        ),
        plate(W - k, 0, W, k, { tl: k }),
      ),
    );
  }
  const ess = (w, tl) =>
    cut(
      plate(0, 0, w, H, { tl, br: K }),
      plate(V, hi[0], w + 9, hi[1], { tl: tl ? n * 0.55 : 0 }),
      plate(-9, lo[0], w - V, lo[1], { br: n * 0.55 }),
    );
  add("S", W * 0.94, ess(W * 0.94, K));
  {
    const w = W * 0.96;
    add(
      "T",
      w,
      join(
        plate(0, H - B, w, H, { tl: c }),
        plate(w / 2 - V / 2, 0, w / 2 + V / 2, H - 1),
      ),
      side * 0.7,
    );
  }
  add(
    "U",
    W,
    cut(plate(0, 0, W, H, { br: K }), plate(V, B, W - V, H + 9, { br: n })),
  );
  {
    const k = Math.min(H * 0.46, W / 2 - V * 0.5);
    add(
      "V",
      W,
      cut(
        plate(0, 0, W, H, { bl: k, br: k }),
        plate(V, B, W - V, H + 9, { bl: inner(k), br: inner(k) }),
      ),
      side * 0.7,
    );
  }
  {
    // One plate runs through; the other is cut around it.
    const T = V * DIAGONAL;
    const w = H + T;
    const s = inside(
      join(fall(w / 2 - T / 2, m, T), rise(w / 2 - T / 2, m, T)),
      plate(0, 0, w, H),
    );
    add(
      "X",
      w,
      G
        ? cut(s, rise(w / 2 - T / 2 - gap, m, gap), rise(w / 2 + T / 2, m, gap))
        : s,
      side * 0.4,
    );
  }
  {
    const w = W * 0.98;
    const y = H * 0.36;
    add(
      "Y",
      w,
      join(
        cut(
          plate(0, y, w, H, { bl: K * 0.9, br: K * 0.9 }),
          plate(V, y + B, w - V, H + 9, { bl: n, br: n }),
        ),
        plate(w / 2 - V / 2, 0, w / 2 + V / 2, y + 1),
      ),
      side * 0.7,
    );
  }
  {
    const w = W * 0.94;
    const T = V * 1.5;
    add(
      "Z",
      w,
      join(
        plate(0, H - B, w, H, { tl: c }),
        plate(0, 0, w, B, { br: c }),
        inside(rise(w / 2 - T / 2, m, T), plate(0, B - 1, w, H - B + 1)),
      ),
    );
  }
  {
    const w = W * 0.98;
    const notch = V * 0.35;
    const y = m + notch * 0.28;
    add(
      "B",
      w,
      cut(
        plate(0, 0, w, H, { tl: c, tr: K * 0.5, br: K }),
        plate(V, hi[0], w - V, hi[1]),
        plate(V, lo[0], w - V, lo[1], { br: n * 0.5 }),
        shape([w + 1, y + notch + 1], [w - notch, y], [w + 1, y - notch - 1]),
      ),
    );
  }

  /* ---- Figures ---- */
  const F = W * 0.9;
  {
    // Two halves of a ring, so it is never an O.
    const zero = ring(F);
    const slash = inside(
      rise(F / 2 - (gap || V * 0.9) / 2, m, gap || V * 0.9),
      plate(V, B, F - V, H - B),
    );
    add(
      "0",
      F,
      G
        ? cut(
            zero,
            inside(
              rise(F / 2 - gap / 2, m, gap),
              join(plate(0, H - B - 1, F, H), plate(0, 0, F, B + 1)),
            ),
          )
        : join(zero, slash),
    );
  }
  if (even) {
    const stem = F / 2 - V / 2;
    add(
      "1",
      F,
      join(
        plate(stem, 0, stem + V, H),
        plate(F * 0.12, H - B, stem + 1, H, { tl: c }),
        plate(F * 0.06, 0, F * 0.94, B, { br: c }),
      ),
    );
  } else {
    add(
      "1",
      V * 1.75,
      join(
        plate(V * 0.75, 0, V * 1.75, H, { br: c }),
        plate(0, H - B, V, H, { tl: c }),
      ),
    );
  }
  add(
    "2",
    F,
    cut(
      plate(0, 0, F, H, { tr: K, br: c }),
      plate(-9, hi[0], F - V, hi[1], { tr: n * 0.55 }),
      plate(V, lo[0], F + 9, lo[1]),
    ),
  );
  add(
    "3",
    F,
    cut(
      plate(0, 0, F, H, { tr: K, br: K }),
      plate(-9, hi[0], F - V, hi[1], { tr: n * 0.55 }),
      plate(-9, lo[0], F - V, lo[1], { br: n * 0.55 }),
      plate(-9, lo[1] - 1, V * 0.55, hi[0] + 1),
    ),
  );
  {
    const stem = F - V * 1.42;
    const bar = [H * 0.2, H * 0.2 + B];
    add(
      "4",
      F,
      join(
        plate(stem, 0, stem + V, H),
        plate(0, bar[0], F, bar[1]),
        plate(0, bar[0], V, H, { tl: c }),
      ),
    );
  }
  add("5", F, ess(F, 0));
  const six = cut(
    plate(0, 0, F, H, { tl: K, br: K }),
    plate(V, hi[0], F + 9, hi[1], { tl: n * 0.55 }),
    plate(V, lo[0], F - V, lo[1], { br: n * 0.55 }),
  );
  add("6", F, six);
  add("9", F, spun(six, F));
  add(
    "8",
    F,
    cut(
      plate(0, 0, F, H, { tl: K, br: K }),
      plate(V, hi[0], F - V, hi[1], { tl: n * 0.55 }),
      plate(V, lo[0], F - V, lo[1], { br: n * 0.55 }),
    ),
  );
  {
    // The leg falls from the bar's right end, then goes straight down.
    const T = V * DIAGONAL;
    const turn = H - B;
    add(
      "7",
      F,
      inside(
        join(
          plate(0, H - B, F, H, { tl: c }),
          plate(F - V, turn - V * 0.42, F, H),
          inside(
            rise(F - T, turn - V * 0.42, T),
            plate(0, 0, F, turn - V * 0.4),
          ),
        ),
        plate(0, 0, F, H, { tl: c }),
      ),
    );
  }

  /* ---- Signs ---- */
  const dot = B * 1.02;
  const tail = shape(
    [0, 1],
    [dot, 1],
    [dot * 0.2, -dot * 0.8],
    [0, -dot * 0.8],
  );
  const pair = [
    plate(0, 70, dot, 70 + dot),
    plate(0, H - 70 - dot, dot, H - 70),
  ];
  add(".", dot, plate(0, 0, dot, dot));
  add(",", dot, join(plate(0, 0, dot, dot), tail));
  add(":", dot, join(...pair));
  add(";", dot, join(pair[1], plate(0, 0, dot, dot), tail));
  add("\u00b7", dot, plate(0, m - dot / 2, dot, m + dot / 2));
  add(
    "\u2026",
    dot * 5,
    join(...[0, 2, 4].map((i) => plate(dot * i, 0, dot * (i + 1), dot))),
  );
  const dash = (w) => plate(0, m - M / 2, w, m + M / 2);
  add("-", W * 0.42, dash(W * 0.42));
  add("\u2212", W * 0.62, dash(W * 0.62));
  add("\u2013", W * 0.62, dash(W * 0.62));
  add("\u2014", W * 0.95, dash(W * 0.95));
  add("_", W * 0.7, plate(0, 0, W * 0.7, B * 0.8));
  {
    const w = W * 0.62;
    const plus = join(
      dash(w),
      plate(w / 2 - M / 2, m - w / 2, w / 2 + M / 2, m + w / 2),
    );
    add("+", w, plus);
    const T = M * 1.3;
    const r = w * 0.42;
    const times = inside(
      join(fall(w / 2 - T / 2, m, T), rise(w / 2 - T / 2, m, T)),
      plate(w / 2 - r, m - r, w / 2 + r, m + r),
    );
    add("\u00d7", w, times);
    add("*", w, moved(times, 0, H * 0.22));
    add(
      "=",
      w,
      join(
        plate(0, m + M * 0.55, w, m + M * 1.4),
        plate(0, m - M * 1.4, w, m - M * 0.55),
      ),
    );
  }
  {
    const w = W * 0.6;
    const slash = shape([0, 0], [V * 0.95, 0], [w, H], [w - V * 0.95, H]);
    add("/", w, slash, side * 0.5);
    add("\\", w, flipped(slash, w), side * 0.5);
    add("|", V * 0.7, plate(0, -40, V * 0.7, H + 40));
  }
  {
    const w = V * 0.72;
    const tick = plate(0, H - 230, w, H, { bl: c * 0.6 });
    const two = join(tick, moved(tick, w * 1.6));
    for (const key of ["'", "\u2019", "\u2018"]) add(key, w, tick, side * 0.7);
    for (const key of ['"', "\u201c", "\u201d"])
      add(key, w * 2.6, two, side * 0.7);
  }
  add(
    "!",
    V,
    join(plate(0, dot + 70, V, H, { tl: c * 0.8 }), plate(0, 0, V, dot)),
  );
  {
    const w = W * 0.86;
    const x = w * 0.34;
    add(
      "?",
      w,
      join(
        cut(
          plate(0, m - M / 2, w, H, { tr: K, br: c }),
          plate(-9, hi[0], w - V, H - B, { tr: n * 0.5 }),
          plate(-9, m - M, x, hi[0] + 1),
        ),
        plate(x, dot + 60, x + V, m),
        plate(x, 0, x + V, dot),
      ),
    );
  }
  {
    const w = W * 0.4;
    const t = V * 0.8;
    const square = cut(plate(0, 0, w, H), plate(t, B, w + 9, H - B));
    const round = cut(
      plate(0, 0, w, H, { tl: K, bl: K }),
      plate(t, B, w + 9, H - B, { tl: n, bl: n }),
    );
    add("[", w, square);
    add("]", w, flipped(square, w));
    add("(", w, round);
    add(")", w, flipped(round, w));
  }
  {
    // Chevrons and arrows, all from one corner.
    const T = V * 1.2;
    const w = m * 0.72 + T;
    const chevron = inside(
      join(
        inside(fall(w - T, m, T), plate(-FAR, m, FAR, H)),
        inside(rise(w - T, m, T), plate(-FAR, 0, FAR, m)),
      ),
      plate(-9, m - m * 0.72, w, m + m * 0.72),
    );
    add(">", w, chevron);
    add("<", w, flipped(chevron, w));
    const long = W * 0.95;
    const arrow = join(
      moved(chevron, long - w),
      plate(0, m - M / 2, long - T * 0.5, m + M / 2),
    );
    add("\u2192", long, arrow);
    add("\u2190", long, flipped(arrow, long));
    const s = W * 0.72;
    add(
      "\u2197",
      s,
      join(
        plate(s * 0.16, s - B, s, s),
        plate(s - V, s * 0.16, s, s),
        inside(rise(-(V * DIAGONAL) / 2, 0, V * DIAGONAL), plate(0, 0, s, s)),
      ),
    );
  }
  {
    // An 8 whose lower corner runs out as a leg, like the R's.
    const w = W * 1.04;
    const r = w * 0.8;
    const T = V * DIAGONAL;
    add(
      "&",
      w,
      join(
        cut(
          plate(0, 0, r, H, { tl: K, tr: K * 0.5, br: K * 1.4 }),
          plate(V, hi[0], r - V, hi[1], { tl: n * 0.55 }),
          plate(V, lo[0], r + 9, lo[1]),
        ),
        inside(fall(w - T, 0, T), plate(V, 0, w, m)),
      ),
    );
  }
  {
    const w = W * 0.96;
    const t = V * 0.62;
    const b = B * 0.7;
    const x = [w * 0.28 - t / 2, w * 0.72 - t / 2];
    const y = [H * 0.32 - b / 2, H * 0.68 - b / 2];
    add(
      "#",
      w,
      join(
        ...x.map((left) => plate(left, 0, left + t, H)),
        ...y.map((foot) => plate(0, foot, w, foot + b)),
      ),
    );
  }
  {
    const w = W;
    const r = W * 0.34;
    const t = V * 0.62;
    const b = B * 0.7;
    const small = cut(
      plate(0, 0, r, H * 0.44, { tl: c, br: c }),
      plate(t, b, r - t, H * 0.44 - b),
    );
    add(
      "%",
      w,
      join(
        moved(small, 0, H * 0.56),
        moved(small, w - r, 0),
        inside(rise(w / 2 - V * 0.5, m, V), plate(w / 2 - m, 0, w / 2 + m, H)),
      ),
    );
  }
  {
    // A square inside an open ring.
    const w = W * 1.08;
    const t = V * 0.72;
    const b = B * 0.78;
    add(
      "@",
      w,
      join(
        cut(
          plate(0, 0, w, H, { tl: K, br: 0, tr: K * 0.6 }),
          plate(t, b, w - t, H - b, { tl: n }),
          plate(w * 0.62, -9, w + 9, b * 1.9),
        ),
        cut(
          plate(w * 0.32, H * 0.28, w - t + 1, H * 0.7, { tl: c }),
          plate(w * 0.32 + t, H * 0.28 + b, w - t * 1.9, H * 0.7 - b),
        ),
      ),
    );
    const small = 0.62;
    const mark = each(glyphs.C.shape, ([x, y]) => [
      (x - side) * small * 0.72 + w * 0.29,
      y * small * 0.72 + H * 0.277,
    ]);
    add(
      "\u00a9",
      w,
      join(
        cut(
          plate(0, 0, w, H, { tl: K, br: K }),
          plate(t * 0.6, b * 0.6, w - t * 0.6, H - b * 0.6, {
            tl: K * 0.8,
            br: K * 0.8,
          }),
        ),
        mark,
      ),
    );
  }
  {
    const s = B * 1.5;
    const t = B * 0.5;
    add(
      "\u00b0",
      s,
      cut(
        plate(0, H - s, s, H, { tl: c * 0.5, br: c * 0.5 }),
        plate(t, H - s + t, s - t, H - t),
      ),
    );
    add("\u25a0", H * 0.7, plate(0, 0, H * 0.7, H * 0.7));
    add(
      "\u2022",
      B * 1.6,
      plate(0, m - B * 0.8, B * 1.6, m + B * 0.8, { tl: c, br: c }),
    );
  }

  glyphs[" "] = { w: W * 0.4, shape: [] };
  glyphs["\u00a0"] = glyphs[" "];
  return glyphs;
}
