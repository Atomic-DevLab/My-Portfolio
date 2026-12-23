/*
  Frame geometry: pure functions, unit-tested in geometry.test.ts.

  A frame is a rectangle with 45-degree chamfered corners, optional notches
  (cut into the shape) or tabs (sticking out of it) along its edges, and
  optional bars: thick segments laid along an edge, as in Subject 25.

  Coordinates are px from the top-left of the element. Every edge is walked
  clockwise from its start corner:
    top:    left to right   (tl -> tr)
    right:  top to bottom   (tr -> br)
    bottom: right to left   (br -> bl)
    left:   bottom to top   (bl -> tl)
*/

export type Point = readonly [x: number, y: number];
export type Corner = "tl" | "tr" | "br" | "bl";
export type Edge = "top" | "right" | "bottom" | "left";
export type Align = "start" | "center" | "end";
export type Cuts = Partial<Record<Corner, number>>;

/** A 45-degree notch along an edge. */
export type Notch = {
  edge: Edge;
  /** Length of the flat part, in px. */
  length: number;
  /** Positive cuts into the shape. Negative makes a tab that sticks out. */
  depth: number;
  /** Where along the edge to place it. Default "start". */
  align?: Align;
  /** Distance in px from the alignment point, along the edge. Default 0. */
  offset?: number;
};

/** A thick segment laid along an edge, flush with the outside of the frame. */
export type Bar = {
  edge: Edge;
  length: number;
  align?: Align;
  offset?: number;
};

export type FrameShape = {
  cuts?: Cuts;
  notches?: readonly Notch[];
  bars?: readonly Bar[];
};

export type Rect = { x: number; y: number; width: number; height: number };

const EDGES: readonly Edge[] = ["top", "right", "bottom", "left"];

const EDGE_CORNERS: Record<Edge, readonly [start: Corner, end: Corner]> = {
  top: ["tl", "tr"],
  right: ["tr", "br"],
  bottom: ["br", "bl"],
  left: ["bl", "tl"],
};

/** Keeps every cut between 0 and half the shorter side, so cuts never cross. */
export function clampCuts(
  width: number,
  height: number,
  cuts: Cuts = {},
): Record<Corner, number> {
  const max = Math.max(0, Math.min(width, height) / 2);
  const clamp = (value = 0) => Math.min(Math.max(value, 0), max);
  return {
    tl: clamp(cuts.tl),
    tr: clamp(cuts.tr),
    br: clamp(cuts.br),
    bl: clamp(cuts.bl),
  };
}

function edgeLength(edge: Edge, width: number, height: number) {
  return edge === "top" || edge === "bottom" ? width : height;
}

/** Maps a distance along an edge, and a depth into the shape, to x and y. */
function edgePoint(
  edge: Edge,
  along: number,
  depth: number,
  width: number,
  height: number,
): Point {
  switch (edge) {
    case "top":
      return [along, depth];
    case "right":
      return [width - depth, along];
    case "bottom":
      return [width - along, height - depth];
    case "left":
      return [depth, height - along];
  }
}

/** Resolves align and offset to a start distance along the edge. */
function resolveStart(
  align: Align = "start",
  offset = 0,
  span: number,
  length: number,
) {
  if (align === "center") return (length - span) / 2 + offset;
  if (align === "end") return length - span - offset;
  return offset;
}

type PlacedNotch = { notch: Notch; start: number; run: number };

/**
 * Keeps the notches that fit on the straight part of an edge, sorted along
 * it. A notch that would overlap a corner cut or an earlier notch is dropped
 * rather than drawn broken.
 */
function placeNotches(
  notches: readonly Notch[],
  edge: Edge,
  length: number,
  startCut: number,
  endCut: number,
): PlacedNotch[] {
  const candidates = notches
    .filter((notch) => notch.edge === edge && notch.length >= 0)
    .map((notch) => {
      const run = Math.abs(notch.depth);
      const span = 2 * run + notch.length;
      const start = resolveStart(notch.align, notch.offset, span, length);
      return { notch, start, end: start + span, run };
    })
    .sort((a, b) => a.start - b.start);

  const placed: PlacedNotch[] = [];
  let cursor = startCut;
  for (const candidate of candidates) {
    if (candidate.start < cursor || candidate.end > length - endCut) continue;
    placed.push(candidate);
    cursor = candidate.end;
  }
  return placed;
}

function samePoint(a: Point, b: Point) {
  return a[0] === b[0] && a[1] === b[1];
}

/** Removes repeated points, including a last point equal to the first. */
function dedupe(points: Point[]) {
  const result: Point[] = [];
  for (const point of points) {
    const last = result.at(-1);
    if (!last || !samePoint(last, point)) result.push(point);
  }
  if (result.length > 1 && samePoint(result[0], result.at(-1)!)) result.pop();
  return result;
}

/**
 * The outline of a frame as a closed list of points.
 *
 * `inset` shrinks the shape on every side. Pass half the stroke width so a
 * stroke sits inside the element instead of being cut by its edge.
 */
export function framePoints(
  width: number,
  height: number,
  shape: FrameShape = {},
  inset = 0,
): Point[] {
  const w = width - inset * 2;
  const h = height - inset * 2;
  if (!(w > 0 && h > 0)) return [];

  const cuts = clampCuts(w, h, shape.cuts);
  const points: Point[] = [];

  for (const edge of EDGES) {
    const [startCorner, endCorner] = EDGE_CORNERS[edge];
    const length = edgeLength(edge, w, h);
    const startCut = cuts[startCorner];
    const endCut = cuts[endCorner];

    points.push(edgePoint(edge, startCut, 0, w, h));
    for (const { notch, start, run } of placeNotches(
      shape.notches ?? [],
      edge,
      length,
      startCut,
      endCut,
    )) {
      points.push(
        edgePoint(edge, start, 0, w, h),
        edgePoint(edge, start + run, notch.depth, w, h),
        edgePoint(edge, start + run + notch.length, notch.depth, w, h),
        edgePoint(edge, start + 2 * run + notch.length, 0, w, h),
      );
    }
    points.push(edgePoint(edge, length - endCut, 0, w, h));
  }

  return dedupe(points).map(([x, y]) => [x + inset, y + inset] as const);
}

/**
 * Where to draw a bar: along the straight part of its edge (clipped at the
 * corner cuts), and flush with the outside of the element.
 */
export function barRect(
  width: number,
  height: number,
  shape: FrameShape,
  bar: Bar,
  thickness: number,
  inset = 0,
): Rect | null {
  const w = width - inset * 2;
  const h = height - inset * 2;
  if (!(w > 0 && h > 0) || bar.length <= 0) return null;

  const cuts = clampCuts(w, h, shape.cuts);
  const [startCorner, endCorner] = EDGE_CORNERS[bar.edge];
  const length = edgeLength(bar.edge, w, h);
  const start = Math.max(
    resolveStart(bar.align, bar.offset, bar.length, length),
    cuts[startCorner],
  );
  const end = Math.min(
    resolveStart(bar.align, bar.offset, bar.length, length) + bar.length,
    length - cuts[endCorner],
  );
  if (end <= start) return null;

  const [x1, y1] = edgePoint(bar.edge, start, 0, w, h);
  const [x2, y2] = edgePoint(bar.edge, end, 0, w, h);

  switch (bar.edge) {
    case "top":
      return {
        x: Math.min(x1, x2) + inset,
        y: 0,
        width: Math.abs(x2 - x1),
        height: thickness,
      };
    case "bottom":
      return {
        x: Math.min(x1, x2) + inset,
        y: height - thickness,
        width: Math.abs(x2 - x1),
        height: thickness,
      };
    case "left":
      return {
        x: 0,
        y: Math.min(y1, y2) + inset,
        width: thickness,
        height: Math.abs(y2 - y1),
      };
    case "right":
      return {
        x: width - thickness,
        y: Math.min(y1, y2) + inset,
        width: thickness,
        height: Math.abs(y2 - y1),
      };
  }
}

function format(value: number) {
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? "0" : String(rounded);
}

/** Points to an SVG path: "M0 0L100 0L100 50L0 50Z". */
export function toSvgPath(points: readonly Point[]) {
  if (points.length === 0) return "";
  return (
    points
      .map(
        ([x, y], index) =>
          `${index === 0 ? "M" : "L"}${format(x)} ${format(y)}`,
      )
      .join("") + "Z"
  );
}

/** Points to a CSS clip-path for an element of exactly that size. */
export function toClipPolygon(points: readonly Point[]) {
  return `polygon(${points
    .map(([x, y]) => `${format(x)}px ${format(y)}px`)
    .join(", ")})`;
}

/**
 * A size-independent chamfer clip-path: works at any element size without
 * measuring, because the cuts are CSS lengths placed with calc().
 * Example: chamferClipPath({ tl: "var(--chamfer-md)", br: "8px" }).
 */
export function chamferClipPath(cuts: Partial<Record<Corner, string>>) {
  const tl = cuts.tl ?? "0px";
  const tr = cuts.tr ?? "0px";
  const br = cuts.br ?? "0px";
  const bl = cuts.bl ?? "0px";
  return `polygon(${[
    `${tl} 0`,
    `calc(100% - ${tr}) 0`,
    `100% ${tr}`,
    `100% calc(100% - ${br})`,
    `calc(100% - ${br}) 100%`,
    `${bl} 100%`,
    `0 calc(100% - ${bl})`,
    `0 ${tl}`,
  ].join(", ")})`;
}

/**
 * Splits an outline into its straight (horizontal or vertical) segments and
 * its diagonals, as two SVG paths. Frame draws the straight ones with crisp
 * edges, landing on whole device pixels like CSS borders, and the diagonals
 * anti-aliased, so a hairline stays sharp at 100%, 125% and 150% scaling.
 */
export function toSegmentPaths(points: readonly Point[]) {
  let straight = "";
  let diagonal = "";
  points.forEach(([x1, y1], index) => {
    const [x2, y2] = points[(index + 1) % points.length];
    const segment = `M${format(x1)} ${format(y1)}L${format(x2)} ${format(y2)}`;
    if (Math.abs(x2 - x1) < 1e-6 || Math.abs(y2 - y1) < 1e-6) {
      straight += segment;
    } else {
      diagonal += segment;
    }
  });
  return { straight, diagonal };
}

/**
 * The cut for a shape inset by `inset` px inside a chamfered one, so their
 * 45-degree edges stay parallel and the gap between them stays even:
 * cut − inset × (2 − sqrt 2), never below zero.
 */
export function insetChamfer(cut: number, inset: number) {
  return Math.max(0, cut - inset * (2 - Math.SQRT2));
}
