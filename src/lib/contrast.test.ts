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

// D26: the brand's filled red buttons carry bone text, so their fill must
// clear 4.5:1 (normal text). The lighter signal red does not, which is why
// buttons use signal-deep.
describe("button fill contrast", () => {
  const bone = parseRgb("#ecebe7")!;

  it("bone on signal-deep reads at 4.5:1 or more", () => {
    expect(contrastRatio(bone, parseRgb("#c41f1b")!)).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it("bone on signal does not, so it is never a text fill", () => {
    expect(contrastRatio(bone, parseRgb("#e5322d")!)).toBeLessThan(4.5);
  });

  it("void on signal (the hover state) reads at 4.5:1 or more", () => {
    expect(
      contrastRatio(parseRgb("#050505")!, parseRgb("#e5322d")!),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("signal-deep still marks a shape on void at 3:1 or more", () => {
    expect(
      contrastRatio(parseRgb("#c41f1b")!, parseRgb("#050505")!),
    ).toBeGreaterThanOrEqual(3);
  });
});
