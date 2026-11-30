// WCAG 2 contrast math. Pure functions, unit-tested in contrast.test.ts.

export type Rgb = readonly [r: number, g: number, b: number];

/**
 * Parses the color formats a browser returns from getComputedStyle
 * ("rgb(5, 5, 5)", "rgba(5, 5, 5, 1)", "rgb(5 5 5)") and hex ("#050505", "#fff").
 * Returns null for anything else.
 */
export function parseRgb(value: string): Rgb | null {
  const input = value.trim().toLowerCase();

  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(input);
  if (hex) {
    const digits =
      hex[1].length === 3
        ? hex[1]
            .split("")
            .map((digit) => digit + digit)
            .join("")
        : hex[1];
    return [
      parseInt(digits.slice(0, 2), 16),
      parseInt(digits.slice(2, 4), 16),
      parseInt(digits.slice(4, 6), 16),
    ];
  }

  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(input);
  if (rgb) {
    return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  }

  return null;
}

function channel(value: number) {
  const srgb = value / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance, 0 (black) to 1 (white). */
export function relativeLuminance([r, g, b]: Rgb) {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** Contrast ratio between two colors, from 1 to 21. Order does not matter. */
export function contrastRatio(a: Rgb, b: Rgb) {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort(
    (x, y) => y - x,
  );
  return (lighter + 0.05) / (darker + 0.05);
}

/** The minimum ratio each use needs (WCAG 2.2 AA). */
export const contrastRequirement = {
  text: 4.5,
  large: 3,
  ui: 3,
  decorative: 0,
} as const;

export type ContrastUse = keyof typeof contrastRequirement;
