import { describe, expect, it } from "vitest";
import {
  barRect,
  chamferClipPath,
  clampCuts,
  framePoints,
  insetChamfer,
  toClipPolygon,
  toSegmentPaths,
  toSvgPath,
} from "./geometry";

// Expected values are worked out by hand from the edge rules in geometry.ts,
// on a 100 x 50 element unless a test says otherwise.

describe("framePoints", () => {
  it("draws a plain rectangle as four corners", () => {
    expect(framePoints(100, 50)).toEqual([
      [0, 0],
      [100, 0],
      [100, 50],
      [0, 50],
    ]);
  });

  it("cuts one corner at 45 degrees", () => {
    expect(framePoints(100, 50, { cuts: { tl: 10 } })).toEqual([
      [10, 0],
      [100, 0],
      [100, 50],
      [0, 50],
      [0, 10],
    ]);
  });

  it("cuts all four corners", () => {
    expect(
      framePoints(100, 50, { cuts: { tl: 10, tr: 10, br: 10, bl: 10 } }),
    ).toEqual([
      [10, 0],
      [90, 0],
      [100, 10],
      [100, 40],
      [90, 50],
      [10, 50],
      [0, 40],
      [0, 10],
    ]);
  });

  it("clamps a cut to half the shorter side", () => {
    expect(framePoints(100, 50, { cuts: { tl: 80 } })).toEqual([
      [25, 0],
      [100, 0],
      [100, 50],
      [0, 50],
      [0, 25],
    ]);
  });

  it("shrinks by the inset on every side", () => {
    expect(framePoints(100, 50, {}, 0.5)).toEqual([
      [0.5, 0.5],
      [99.5, 0.5],
      [99.5, 49.5],
      [0.5, 49.5],
    ]);
  });

  it("returns no points for an element with no area", () => {
    expect(framePoints(0, 50)).toEqual([]);
    expect(framePoints(100, 50, {}, 25)).toEqual([]);
  });

  it("cuts a notch into the top edge with 45-degree sides", () => {
    expect(
      framePoints(100, 50, {
        notches: [{ edge: "top", offset: 20, length: 30, depth: 5 }],
      }),
    ).toEqual([
      [0, 0],
      [20, 0],
      [25, 5],
      [55, 5],
      [60, 0],
      [100, 0],
      [100, 50],
      [0, 50],
    ]);
  });

  it("raises a centered tab out of the top edge", () => {
    const points = framePoints(100, 50, {
      notches: [{ edge: "top", align: "center", length: 20, depth: -5 }],
    });
    expect(points.slice(1, 5)).toEqual([
      [35, 0],
      [40, -5],
      [60, -5],
      [65, 0],
    ]);
  });

  it("walks the right edge from top to bottom", () => {
    expect(
      framePoints(100, 50, {
        notches: [{ edge: "right", offset: 10, length: 10, depth: 4 }],
      }),
    ).toEqual([
      [0, 0],
      [100, 0],
      [100, 10],
      [96, 14],
      [96, 24],
      [100, 28],
      [100, 50],
      [0, 50],
    ]);
  });

  it("walks the bottom edge from right to left, end-aligned", () => {
    expect(
      framePoints(100, 50, {
        notches: [{ edge: "bottom", align: "end", length: 10, depth: 2 }],
      }),
    ).toEqual([
      [0, 0],
      [100, 0],
      [100, 50],
      [14, 50],
      [12, 48],
      [2, 48],
      [0, 50],
    ]);
  });

  it("drops a notch that would overlap a corner cut", () => {
    expect(
      framePoints(100, 50, {
        cuts: { tl: 20 },
        notches: [{ edge: "top", offset: 10, length: 10, depth: 3 }],
      }),
    ).toEqual(framePoints(100, 50, { cuts: { tl: 20 } }));
  });

  it("drops a notch that would overlap an earlier one", () => {
    const both = framePoints(100, 50, {
      notches: [
        { edge: "top", offset: 10, length: 10, depth: 2 },
        { edge: "top", offset: 15, length: 10, depth: 2 },
      ],
    });
    const first = framePoints(100, 50, {
      notches: [{ edge: "top", offset: 10, length: 10, depth: 2 }],
    });
    expect(both).toEqual(first);
  });
});

describe("clampCuts", () => {
  it("treats missing and negative cuts as zero", () => {
    expect(clampCuts(100, 50, { tl: -5 })).toEqual({
      tl: 0,
      tr: 0,
      br: 0,
      bl: 0,
    });
  });
});

describe("barRect", () => {
  it("starts a top bar where the corner cut ends", () => {
    expect(
      barRect(100, 50, { cuts: { tl: 10 } }, { edge: "top", length: 40 }, 4),
    ).toEqual({ x: 10, y: 0, width: 30, height: 4 });
  });

  it("centers a bar on the right edge, flush with the outside", () => {
    expect(
      barRect(100, 50, {}, { edge: "right", align: "center", length: 20 }, 3),
    ).toEqual({ x: 97, y: 15, width: 3, height: 20 });
  });

  it("walks the bottom edge from right to left", () => {
    expect(
      barRect(100, 50, { cuts: { br: 10 } }, { edge: "bottom", length: 30 }, 4),
    ).toEqual({ x: 70, y: 46, width: 20, height: 4 });
  });

  it("walks the left edge from bottom to top, with an inset", () => {
    expect(
      barRect(100, 50, {}, { edge: "left", offset: 5, length: 10 }, 2, 1),
    ).toEqual({ x: 0, y: 34, width: 2, height: 10 });
  });

  it("returns null for a bar entirely inside a corner cut", () => {
    expect(
      barRect(100, 50, { cuts: { tl: 20 } }, { edge: "top", length: 10 }, 4),
    ).toBeNull();
  });
});

describe("output formats", () => {
  it("writes an SVG path with rounded numbers and no negative zero", () => {
    expect(
      toSvgPath([
        [0, 0],
        [10.004, 0],
        [10, -0.001],
      ]),
    ).toBe("M0 0L10 0L10 0Z");
    expect(toSvgPath([])).toBe("");
  });

  it("writes a px clip-path polygon", () => {
    expect(
      toClipPolygon([
        [0, 0],
        [1.5, 2],
      ]),
    ).toBe("polygon(0px 0px, 1.5px 2px)");
  });

  it("writes a size-independent chamfer clip-path", () => {
    expect(chamferClipPath({ tl: "8px", br: "8px" })).toBe(
      "polygon(8px 0, calc(100% - 0px) 0, 100% 0px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0px 100%, 0 calc(100% - 0px), 0 8px)",
    );
  });
});

describe("toSegmentPaths", () => {
  it("puts a plain rectangle entirely in the straight path", () => {
    expect(toSegmentPaths(framePoints(100, 50))).toEqual({
      straight: "M0 0L100 0M100 0L100 50M100 50L0 50M0 50L0 0",
      diagonal: "",
    });
  });

  it("separates a cut corner into the diagonal path", () => {
    const { straight, diagonal } = toSegmentPaths(
      framePoints(100, 50, { cuts: { tl: 10 } }),
    );
    expect(diagonal).toBe("M0 10L10 0");
    expect(straight).toBe("M10 0L100 0M100 0L100 50M100 50L0 50M0 50L0 10");
  });
});

describe("insetChamfer", () => {
  it("shrinks the cut by inset × (2 − sqrt 2), never below zero", () => {
    expect(insetChamfer(16, 6)).toBeCloseTo(12.485, 3);
    expect(insetChamfer(2, 6)).toBe(0);
  });
});
