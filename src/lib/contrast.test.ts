import { describe, expect, it } from "vitest";
import { contrastRatio, parseRgb } from "./contrast";

describe("parseRgb", () => {
  it("reads hex colors, short and long", () => {
    expect(parseRgb("#fff")).toEqual([255, 255, 255]);
    expect(parseRgb("#050505")).toEqual([5, 5, 5]);
  });

  it("reads the formats getComputedStyle returns", () => {
    expect(parseRgb("rgb(5, 5, 5)")).toEqual([5, 5, 5]);
    expect(parseRgb("rgba(1, 2, 3, 0.5)")).toEqual([1, 2, 3]);
    expect(parseRgb("rgb(1 2 3)")).toEqual([1, 2, 3]);
  });

  it("returns null for formats it does not handle", () => {
    expect(parseRgb("oklch(0.5 0.1 20)")).toBeNull();
  });
});

describe("contrastRatio", () => {
  it("gives 21 for black on white and 1 for identical colors", () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
    expect(contrastRatio([90, 90, 90], [90, 90, 90])).toBe(1);
  });

  it("does not depend on argument order", () => {
    expect(contrastRatio([229, 50, 45], [5, 5, 5])).toBe(
      contrastRatio([5, 5, 5], [229, 50, 45]),
    );
  });

  it("matches a published reference value (#777 on white is 4.48:1)", () => {
    expect(contrastRatio([119, 119, 119], [255, 255, 255])).toBeCloseTo(
      4.48,
      2,
    );
  });
});
