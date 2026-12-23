/*
  The pen the space's screens are drawn with (screens.ts): the owner's own
  Subject 25 grammar as canvas shapes. Heavy plates with slanted ends, `//`
  stripes, 45-degree cuts, inverted chips, dated entries.

  A screen is drawn in three layers, one per colour channel, and the space's
  shader colours and animates each on its own:
    ink     (red channel)    bars and lines: white
    data    (green channel)  text and small marks: comes in row by row
    signal  (blue channel)   the red parts: come on last
  The alpha channel is the glass: how much a screen hides what is behind it.
*/

export type Point = readonly [number, number];
/** The site's voices (globals.css): `display` for titles, `strong` for small
 *  heavy words (names, dates, file IDs), `light` for figures, `label` for
 *  words in capitals, `body` for sentences, `code` for code. */
export type Face = "display" | "strong" | "light" | "label" | "body" | "code";
export type Fonts = Record<Face, { family: string; weight: number }>;
type Layer = "ink" | "data" | "signal" | "black";

/** Gets the site's typefaces ready for a canvas (src/lib/fonts.ts). */
export async function loadFonts(): Promise<Fonts> {
  const css = getComputedStyle(document.documentElement);
  const family = (name: string) =>
    css.getPropertyValue(`--font-${name}`) || "sans-serif";
  const orbitron = family("orbitron");
  const martian = family("martian");
  await Promise.all(
    [orbitron, martian].map((name) =>
      document.fonts.load(`20px ${name}`).catch(() => []),
    ),
  );
  return {
    display: { family: orbitron, weight: 900 },
    strong: { family: orbitron, weight: 800 },
    light: { family: orbitron, weight: 400 },
    label: { family: orbitron, weight: 500 },
    body: { family: orbitron, weight: 500 },
    code: { family: martian, weight: 400 },
  };
}

/** Letter spacing by face, as a share of the size. */
const TRACK: Record<Face, number> = {
  display: 0,
  strong: 0.03,
  light: 0.02,
  label: 0.08,
  body: 0.04,
  code: 0.02,
};

const paint = (layer: Layer, strength = 1) => {
  const v = Math.round(255 * strength);
  if (layer === "ink") return `rgb(${v},0,0)`;
  if (layer === "data") return `rgb(0,${v},0)`;
  if (layer === "signal") return `rgb(0,0,${v})`;
  return "rgb(0,0,0)";
};

export type TextStyle = {
  font?: Face;
  size?: number;
  /** Letter spacing, as a share of the size. */
  track?: number;
  layer?: Layer;
  strength?: number;
  align?: CanvasTextAlign;
};

export class Kit {
  constructor(
    readonly c: CanvasRenderingContext2D,
    private readonly fonts: Fonts,
  ) {
    c.textBaseline = "alphabetic";
    c.lineJoin = "miter";
  }

  path(points: readonly Point[], close = true) {
    this.c.beginPath();
    points.forEach(([x, y], i) =>
      i ? this.c.lineTo(x, y) : this.c.moveTo(x, y),
    );
    if (close) this.c.closePath();
  }

  fill(points: readonly Point[], layer: Layer = "ink", strength = 1) {
    this.path(points);
    this.c.fillStyle = paint(layer, strength);
    this.c.fill();
  }

  /** Dark glass: hides part of what is behind the screen. */
  glass(points: readonly Point[], opacity = 0.82) {
    this.path(points);
    this.c.fillStyle = `rgba(0,0,0,${opacity})`;
    this.c.fill();
  }

  line(
    points: readonly Point[],
    { width = 2.5, layer = "ink" as Layer, strength = 1, close = false } = {},
  ) {
    this.path(points, close);
    this.c.lineWidth = width;
    this.c.strokeStyle = paint(layer, strength);
    this.c.stroke();
  }

  rect(
    x: number,
    y: number,
    w: number,
    h: number,
    layer: Layer = "ink",
    strength = 1,
  ) {
    this.c.fillStyle = paint(layer, strength);
    this.c.fillRect(x, y, w, h);
  }

  /** A solid bar. Its ends lean by `left` and `right` pixels. */
  bar(
    x: number,
    y: number,
    w: number,
    h: number,
    left = 0,
    right = 0,
    strength = 1,
  ) {
    this.fill(
      [
        [x + Math.max(0, left), y],
        [x + w - Math.max(0, right), y],
        [x + w + Math.min(0, right), y + h],
        [x - Math.min(0, left), y + h],
      ],
      "ink",
      strength,
    );
  }

  /** The `//` stripes beside a plate, leaning right. */
  slashes(
    x: number,
    y: number,
    h: number,
    count: number,
    width = 14,
    gap = 12,
  ) {
    for (let i = 0; i < count; i++) {
      const at = x + i * (width + gap);
      this.fill([
        [at + h, y],
        [at + h + width, y],
        [at + width, y + h],
        [at, y + h],
      ]);
    }
  }

  /** Picks up a face: the canvas wants its size and spacing with it. */
  private face(font: Face, size: number, track = TRACK[font]) {
    const { family, weight } = this.fonts[font];
    this.c.font = `${weight} ${size}px ${family}`;
    this.c.letterSpacing = `${(size * track).toFixed(2)}px`;
  }

  text(content: string, x: number, y: number, style: TextStyle = {}) {
    const {
      font = "label",
      size = 24,
      track = TRACK[font],
      layer = "data",
      strength = 1,
      align = "left",
    } = style;
    const { c } = this;
    this.face(font, size, track);
    c.textAlign = align;
    c.fillStyle = paint(layer, strength);
    c.fillText(content, x, y);
    return c.measureText(content).width;
  }

  /** As much of the text as fits in `width`, with an ellipsis if cut. */
  fit(content: string, width: number, style: TextStyle = {}) {
    const { font = "label", size = 24, track } = style;
    this.face(font, size, track);
    let shown = content;
    while (shown.length > 1 && this.c.measureText(shown).width > width)
      shown = `${shown.slice(0, -2)}…`;
    return shown;
  }

  /** The one size, `size` at most, at which each of these texts fits. */
  sizeFor(texts: readonly string[], width: number, style: TextStyle = {}) {
    const { font = "label", size = 24, track } = style;
    this.face(font, size, track);
    const widest = Math.max(
      ...texts.map((text) => this.c.measureText(text).width),
    );
    return Math.min(size, (size * width) / widest);
  }

  /** Text broken into lines no wider than `width`; returns the last y. */
  wrap(
    content: string,
    x: number,
    y: number,
    width: number,
    leading: number,
    style: TextStyle = {},
  ) {
    const { font = "body", size = 24, track } = style;
    this.face(font, size, track);
    let line = "";
    let at = y;
    for (const word of content.split(" ")) {
      const longer = line ? `${line} ${word}` : word;
      if (line && this.c.measureText(longer).width > width) {
        this.text(line, x, at, { ...style, font });
        line = word;
        at += leading;
      } else line = longer;
    }
    if (line) this.text(line, x, at, { ...style, font });
    return at;
  }

  /** Black text on a white plate, as on the Subject 25 coordinates. */
  chip(content: string, x: number, y: number, size = 24) {
    this.face("label", size);
    const width = this.c.measureText(content).width + size;
    this.rect(x, y - size * 1.02, width, size * 1.36);
    this.text(content, x + size / 2, y, { size, layer: "black" });
    return width;
  }

  ring(
    x: number,
    y: number,
    r: number,
    {
      from = 0,
      to = 1,
      width = 2.5,
      layer = "ink" as Layer,
      strength = 1,
    } = {},
  ) {
    this.c.beginPath();
    this.c.arc(x, y, r, (from - 0.25) * Math.PI * 2, (to - 0.25) * Math.PI * 2);
    this.c.lineWidth = width;
    this.c.strokeStyle = paint(layer, strength);
    this.c.stroke();
  }

  /** Marks around a circle, `count` for a whole turn. */
  ticks(
    x: number,
    y: number,
    r: number,
    count: number,
    size: number,
    { width = 2, strength = 1, every = 1 } = {},
  ) {
    for (let i = 0; i < count; i += every) {
      const a = (i / count - 0.25) * Math.PI * 2;
      this.line(
        [
          [x + Math.cos(a) * r, y + Math.sin(a) * r],
          [x + Math.cos(a) * (r + size), y + Math.sin(a) * (r + size)],
        ],
        { width, strength },
      );
    }
  }

  /** Four small squares, set in from a frame's corners. */
  corners(x: number, y: number, w: number, h: number, size = 8) {
    for (const [cx, cy] of [
      [x, y],
      [x + w - size, y],
      [x, y + h - size],
      [x + w - size, y + h - size],
    ])
      this.rect(cx, cy, size, size);
  }

  /**
   * The INTEL panel: a heavy bar along the top left that ends in a 45-degree
   * step down, and a heavy bar with a foot on the right. `step` is the drop.
   */
  panel(
    x: number,
    y: number,
    w: number,
    h: number,
    { split = 0.54, step = 56, weight = 18, glass = 0.92 } = {},
  ) {
    const cut = x + w * split;
    const shape: Point[] = [
      [x, y],
      [cut, y],
      [cut + step, y + step],
      [x + w, y + step],
      [x + w, y + h],
      [x, y + h],
    ];
    this.glass(shape, glass);
    this.line(shape, { width: 3, close: true });
    this.fill([
      [x, y],
      [cut, y],
      [cut + weight, y + weight],
      [x, y + weight],
    ]);
    const right = x + w;
    this.fill([
      [right - weight, y + step],
      [right, y + step],
      [right, y + h],
      [right - weight * 1.7, y + h],
      [right - weight * 1.7, y + h - 34],
      [right - weight, y + h - 34 - weight * 0.7],
    ]);
  }

  /** A plain window with a title bar: code, lists. */
  window(
    x: number,
    y: number,
    w: number,
    h: number,
    title: string,
    tag: string,
  ) {
    const cut = 34;
    const shape: Point[] = [
      [x, y],
      [x + w - cut, y],
      [x + w, y + cut],
      [x + w, y + h],
      [x + cut, y + h],
      [x, y + h - cut],
    ];
    this.glass(shape, 0.95);
    this.line(shape, { width: 3, close: true });
    this.title(x, y, title);
    this.text(tag, x + w - 58, y + 36, {
      size: 19,
      align: "right",
      strength: 0.72,
    });
    // A heavy foot on the lower right.
    this.fill([
      [x + w - 190, y + h - 11],
      [x + w, y + h - 11],
      [x + w, y + h],
      [x + w - 201, y + h],
    ]);
  }

  /** A title: black on a plate that ends in a slant, then two stripes. */
  title(x: number, y: number, title: string) {
    const size = 21;
    this.face("strong", size);
    const plate = this.c.measureText(title).width + 84;
    this.fill([
      [x, y],
      [x + plate, y],
      [x + plate - 54, y + 54],
      [x, y + 54],
    ]);
    this.text(title, x + 24, y + 35, { font: "strong", size, layer: "black" });
    this.slashes(x + plate - 40, y, 54, 2, 13, 13);
  }

  /** A strip of bars from a text's character codes: real data, as bars. */
  barcode(content: string, x: number, y: number, w: number, h: number) {
    const bits = [...content].flatMap((char) =>
      [...char.charCodeAt(0).toString(2).padStart(7, "0")].map(Number),
    );
    const step = h / bits.length;
    bits.forEach((bit, i) => {
      if (bit) this.rect(x, y + i * step, w, step * 0.98);
      else if (i % 3 === 0)
        this.rect(x, y + i * step, w, step * 0.3, "ink", 0.7);
    });
  }
}
