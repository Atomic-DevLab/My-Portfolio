/*
  Motion tokens for JavaScript animations (CLAUDE.md Motion rule 6).

  CSS transitions read the same values from globals.css (--ease-*,
  --duration-*). motion.test.ts fails if the two copies drift apart.
*/

/** Cubic-bezier easing curves. */
export const ease = {
  /** Control layer: fast, decisive ease-out. */
  outStrong: [0.23, 1, 0.32, 1],
  /** Cinematic entrances: a long, soft landing. */
  outExpo: [0.16, 1, 0.3, 1],
  /** Cinematic scene changes: heavy at both ends. */
  inOutHeavy: [0.76, 0, 0.24, 1],
} as const;

/** Durations in seconds (Motion's unit). */
export const duration = {
  control: 0.16,
  panel: 0.32,
  scene: 0.9,
} as const;

/**
 * Blocks born as they scroll into view (Reveal, D33): the page birth's
 * score at its "reveal" pace (choreography.ts). Content that replaces
 * other content in place rises by `distance` (--distance-rise).
 */
export const reveal = {
  /** How far below its place swapped-in content starts, in px. */
  distance: 16,
  /** Delay between siblings in a grid, in seconds. */
  stagger: 0.12,
  /** Share of the element that must be visible to start: at once, so it
   *  draws itself while it still swings into place (space.css, `hang`). */
  amount: 0.02,
} as const;

/** Frame outlines drawing themselves in. */
export const draw = {
  duration: 0.9,
  amount: 0.2,
} as const;

/** A label decoding from random glyphs. */
export const decode = {
  duration: 0.6,
  /** Glyph changes per second: low enough to stay calm, never a flash. */
  fps: 20,
  glyphs: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
} as const;

/**
 * Scene cuts between pages: the crossfade used when no cut plays (reduced
 * motion, or a navigation no link started). The full and short cuts and
 * the intro are choreographed sequences, timed in src/lib/choreography.ts.
 */
export const scene = {
  /** The old page fading out. */
  exit: 0.2,
} as const;

/**
 * The cinematic sequences (D29): scene cuts, the intro and the page boot,
 * in milliseconds. CSS runs them; the root layout exposes these numbers as
 * CSS custom properties.
 */
export { boot, cut, intro } from "./choreography";
