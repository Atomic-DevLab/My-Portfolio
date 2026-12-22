import widths from "@/fonts/dossier-heavy.json";

/*
  Titles are set like posters (D38): broken into short lines and sized so
  that the widest line fills the room it has. The browser can only fit
  text by measuring it, late and in JavaScript. We know our own typeface,
  so the width of every line is worked out here, at build time, and CSS
  does the rest: font-size = room / width (`type-giant` in globals.css).
*/

/** A line holds two words only while they stay this short together. */
const LINE = 10;

/** "Project Talos" -> ["Project", "Talos"], "Page not found" -> 2 lines. */
export function titleLines(title: string): string[] {
  const lines: string[] = [];
  for (const word of title.split(" ")) {
    const last = lines.at(-1);
    if (last && `${last} ${word}`.length <= LINE)
      lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** The space each letter carries at its sides (`side`, weights.mjs). */
const SIDE = 26;

/**
 * How wide a line's ink is in the heavy cut, in multiples of its font
 * size: without the space before its first letter and after its last.
 */
export function lineWidth(line: string): number {
  const known: Record<string, number> = widths;
  const letters = [...line.toUpperCase()];
  // An unknown letter falls back to another font: assume a wide one.
  const sum = letters.reduce((sum, key) => sum + (known[key] ?? 932), 0);
  return (sum - 2 * SIDE) / 1000;
}

/** What the widest line of a title needs. */
export const titleFit = (lines: readonly string[]) =>
  Math.max(...lines.map(lineWidth));
