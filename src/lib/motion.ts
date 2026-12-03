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

/** Sections rising into view as they scroll in. */
export const reveal = {
  /** How far below its place a section starts, in px. */
  distance: 16,
  duration: 0.6,
  /** Delay between siblings in a grid, in seconds. */
  stagger: 0.06,
  /** Share of the element that must be visible to start. */
  amount: 0.15,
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
 * Scene cuts between pages (D24). The first visit to a section gets the
 * full cut: the old page lifts away, the new one wipes in from the top and
 * a project cover travels to its new place. Repeat visits get a short
 * rise using `duration.panel`. CSS runs these (transitions.css).
 */
export const scene = {
  /** The old page leaving. */
  exit: 0.2,
  /** The new page wiping in, first visit only. */
  wipe: 0.7,
  /** A cover travelling from its card to the case study, first visit. */
  morph: 0.6,
} as const;

/**
 * The intro, once per session (D24, CLAUDE.md Motion rule 1). The MA mark
 * draws its outline, fills, then flies into the header while the cover
 * panel slides away. draw + fill + exit stays under 1.5 s.
 */
export const intro = {
  draw: 0.5,
  fill: 0.3,
  exit: 0.55,
  /** Reduced motion: how long the still mark shows before it fades. */
  hold: 0.4,
} as const;
