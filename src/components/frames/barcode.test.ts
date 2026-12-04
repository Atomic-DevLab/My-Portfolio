import { describe, expect, it } from "vitest";
import { barcodeBars } from "./barcode";

describe("barcodeBars", () => {
  it("draws the same code for the same text", () => {
    expect(barcodeBars("MA-007")).toEqual(barcodeBars("MA-007"));
  });

  it("draws different codes for different texts", () => {
    expect(barcodeBars("MA-007").bars).not.toEqual(barcodeBars("MA-001").bars);
  });

  it("starts and ends with guard bars", () => {
    const { bars, width } = barcodeBars("MA-008");
    expect(bars.slice(0, 2)).toEqual([
      { x: 0, width: 1 },
      { x: 2, width: 1 },
    ]);
    expect(bars.at(-1)).toEqual({ x: width - 1, width: 1 });
  });

  it("uses whole units, bars one to three wide, never overlapping", () => {
    const { bars } = barcodeBars("Muhammad Abdullah", 40);
    expect(bars).toHaveLength(40 + 4);
    bars.forEach((bar, index) => {
      expect(Number.isInteger(bar.x)).toBe(true);
      expect(bar.width).toBeGreaterThanOrEqual(1);
      expect(bar.width).toBeLessThanOrEqual(3);
      const next = bars[index + 1];
      if (next) expect(next.x).toBeGreaterThan(bar.x + bar.width - 1);
    });
  });
});
