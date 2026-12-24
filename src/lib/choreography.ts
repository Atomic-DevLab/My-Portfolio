/*
  The cinematic sequences: the intro, the scene cuts between pages and the
  page birth. CSS runs them (src/app/boot.css, transitions.css); this file
  is the one source of their timing and curves (CLAUDE.md Motion rule 6,
  through src/lib/motion.ts).

  D31 (2026-12-08) set one grammar for every sequence:

    line -> shell -> scaffold -> data -> signal -> lock

  D33 (2026-12-09), after the owner's review: the cut screens stay as they
  are, but the page that follows must come to life, not assemble. Nothing
  travels. Every block is born where it lives: target brackets find it, its
  top edge draws lit from the corner and cools, the shell extrudes down from
  that line, the data resolves (headings pull into focus, paragraphs
  fade up, rows fill one by one), the red signal warms up last.
  The backdrop is there from the first frame; the page is born in front of
  it. Light ramps instead of on/off flicker, and curves are springs instead
  of a snap.

  The root layout turns these numbers into CSS custom properties
  (`choreographyCss`), so CSS and the scripts that switch states read the
  same values. choreography.test.ts checks the rules: readability, the
  order of the stages, and flash safety.

  Times are milliseconds from the start of the sequence.
*/

import type { CSSProperties } from "react";

export type Span = { readonly start: number; readonly duration: number };
type Timeline = Readonly<Record<string, Span | number>>;

export const end = (span: Span) => span.start + span.duration;

/**
 * The page birth (D33): how a page comes to life. This is its score, at
 * pace 1. Times count from the block's own start: blocks start in reading
 * order, `block` apart (the title, then the left block, then the
 * right and the bottom ones). The rest of the page counts from the birth's
 * start. CSS multiplies every time by the pace (`bootPace`) where it uses
 * it, so each kind of birth plays the same score at its own speed.
 *
 * - seed, seedOut: target brackets find the block, then leave once it is
 *   complete (first screen only).
 * - line, cool: the top edge draws from the corner, lit, then cools to its
 *   resting colour.
 * - shell, close: the fill extrudes down from that line with the side
 *   edges; the bottom edge and the cut corners close it.
 * - slice: headings converge from soft slices and pull into focus.
 * - object: a page's object comes out of the dark, in its ring.
 * - flick: small parts power on, in an uneven cascade (--bi, `place`);
 *   rows draw their line lit, then their text powers on (`rowGap` later).
 * - scan: paragraphs fade up; images in a frame come up under a
 *   soft-edged scan.
 * - sweep: a band sweeps down the ID card's rows.
 * - signal: the red parts warm up last.
 * - rest: everything below the first screen fades up.
 */
export const boot = {
  block: 120,
  seed: { start: 0, duration: 520 },
  seedOut: { start: 1240, duration: 360 },
  line: { start: 60, duration: 520 },
  cool: { start: 580, duration: 560 },
  shell: { start: 300, duration: 560 },
  close: { start: 760, duration: 240 },
  slice: { start: 420, duration: 760 },
  object: { start: 240, duration: 960 },
  flick: { start: 520, duration: 320 },
  /** Between two places of a cascade (--bi). */
  stagger: 70,
  /** A row's line draws this long; its text powers on `rowGap` later. */
  rowLine: 300,
  rowGap: 90,
  scan: { start: 640, duration: 640 },
  sweep: { start: 860, duration: 860 },
  signal: { start: 1200, duration: 320 },
  rest: { start: 1560, duration: 440 },
} as const;

/** The blocks after the first: the left one, then the right and bottom. */
export const BLOCKS_AFTER_FIRST = 2;

/** The whole birth at pace 1 (the score), until its last part has landed. */
export const bootTotal = 2000;

/**
 * How fast each kind of birth plays (a multiplier on `boot`), the owner's
 * call on 2026-12-09: the intro and a first visit to a section in 1.8 s, a
 * repeat or a reload in 0.9 s, and a block born as it scrolls into view at
 * the repeat's pace (it happens often, like a repeat).
 */
export const bootPace = {
  intro: 0.9,
  full: 0.9,
  short: 0.45,
  reveal: 0.45,
} as const;

export type BootKind = "full" | "short";

/*
  The cascade's places (--bi). An even beat (0, 1, 2, ...) reads as a
  template; a fixed uneven one reads as data arriving. Fixed, not random,
  so every storyboard repeats exactly.
*/
const STEPS = [1, 0.65, 1.35, 0.8, 1.2, 0.7, 1.3, 0.9, 1.1, 0.75, 1.25, 0.85];

/** The place of the cascade's `index`th part: about `index`, unevenly. */
export function place(index: number) {
  let sum = 0;
  for (let i = 0; i < index; i++) sum += STEPS[i % STEPS.length];
  return Math.round(sum * 100) / 100;
}

/** A part's place in the birth's cascade, as its style (boot.css). */
export const bootAt = (index: number) =>
  ({ "--bi": place(index) }) as CSSProperties;

/** The furthest place used by any cascade: the home hero's track. */
export const CASCADE_MAX = place(10);

/*
  The curves, as CSS `linear()` easing: a list of points the browser joins
  with straight segments, so any curve can be drawn, and it still runs on
  the compositor. A cubic-bezier cannot draw a spring.
*/

const linear = (curve: (t: number) => number, points = 24) =>
  `linear(${Array.from({ length: points + 1 }, (_, i) =>
    i === points ? 1 : Math.round(curve(i / points) * 10000) / 10000,
  ).join(", ")})`;

/**
 * Settle: a critically damped spring let go from rest. It starts softly,
 * moves decisively and settles for a long time, with no bounce. Its
 * stiffness is chosen so it has settled to within 0.1% at the end:
 * (1 + ω) e^-ω = 0.001.
 */
const OMEGA = 9.23;
export const settleCurve = linear(
  (t) => 1 - (1 + OMEGA * t) * Math.exp(-OMEGA * t),
);

/** Glide: an exponential approach, for lines drawing out. */
const GLIDE = 5;
export const glideCurve = linear(
  (t) => (1 - Math.exp(-GLIDE * t)) / (1 - Math.exp(-GLIDE)),
);

/**
 * The intro (D31, page birth since D33). Once per session, on the
 * session's first page; any key, click or tap skips it. All times count
 * from the first paint, and the whole sequence is one CSS timeline, so
 * nothing restyles the page while it moves.
 */
export const intro = {
  /**
   * Nothing moves before this. Right after the first paint the browser is
   * busy starting the GPU and the page's JavaScript, and drops frames for
   * up to 470 ms (measured 2026-12-08, Chrome's own frame verdicts):
   * anything moving would jump. A node holds still at the centre meanwhile,
   * and the horizon grows out of it.
   */
  still: 560,
  /** A line draws across the dark from the centre: the horizon. */
  horizon: { start: 560, duration: 560 },
  /** The operator's box unfolds from the horizon, brackets lock on it. */
  box: { start: 980, duration: 380 },
  boxLock: { start: 1040, duration: 560 },
  /** Guide lines grow from the horizon at the content's edges. */
  scaffold: { start: 1160, duration: 620 },
  markDraw: { start: 1300, duration: 320 },
  markFill: { start: 1620, duration: 160 },
  /** The box's small parts flick on in turn (--bi). */
  boxData: { start: 1340, duration: 220 },
  boxStagger: 120,
  /** The operator's name locks in. */
  boxTitle: { start: 1440, duration: 600 },
  bar: { start: 1720, duration: 320 },
  /** The box holds, readable, then folds; the mark flies to the header. */
  fold: { start: 2800, duration: 280 },
  flight: { start: 2800, duration: 640 },
  header: { start: 2900, duration: 440 },
  headerStagger: 60,
  /** The veil lifts as the box folds. */
  veil: { start: 2800, duration: 260 },
  /**
   * The page is born at the intro's pace: 1.8 s, until 4760. It starts a
   * beat after the fold, not with it: the fold, the mark's flight, the
   * veil and the birth's first frames starting together cost frames
   * (measured 2026-12-09).
   */
  form: 2960,
  /**
   * The guide lines fold back into the horizon with the box, so the page
   * is born on a clean screen. Until 2026-12-15 they stayed until the
   * page completed; the owner found they lingered over the content.
   */
  scaffoldOut: { start: 2800, duration: 280 },
  /** The footer and the edge rails, as the page completes. */
  rest: { start: 4360, duration: 400 },
  /** The whole intro, from the first paint. */
  total: 4960,
  /** Reduced motion: the finished box shows this long, then fades. */
  hold: 400,
  fade: 320,
  /** Any input: the overlay fades this fast. */
  skip: 180,
} as const;

/**
 * The intro over the living space (D37). If the space behind the pages is
 * ready in time, it lights up behind the box with its camera creeping in
 * from far away, and the box folds into a flight instead of onto a page:
 * the page is born as the camera slows down in front of it. These times
 * then replace the intro's own; without the space, the intro above plays.
 *
 * The page switches to this version once, between `choose` and `latest`,
 * while the box holds still: the switch restyles the whole page, and
 * nothing may move at that moment.
 */
export const introSpace = {
  /** Not before the box powers up: its flash is what lights the space. */
  light: 1300,
  choose: 2300,
  latest: 2600,
  fly: { start: 2800, duration: 2500 },
  /** From the flight's start: when the page's own screens start to form. */
  gather: 350,
  form: 4000,
  rest: { start: 5400, duration: 400 },
  total: 6000,
} as const;

/**
 * Scene cuts (D31, D37). A cut starts at the click: the old page jitters
 * and goes dark as a hairline, the seam, sweeps down over it to the centre
 * (`close`) and the camera takes off behind it. The destination's box
 * unfolds from the seam and boots (full), or a tag flicks on it (short).
 * At `push` the new page is requested: only the flight moves then, and that
 * is drawn on a thread of its own, so the swap never stutters. Once the page
 * is in, the reveal: the box folds, the seam leaves (`open`), and the new
 * page is born (the birth, from `form`, at the cut's pace).
 *
 * Times up to `push` count from the click; the rest count from the moment
 * the new page is in (`pageReady`).
 * full: the first visit to a section. short: a repeat.
 */
export const cut = {
  full: {
    exit: { start: 0, duration: 440 },
    close: { start: 0, duration: 440 },
    box: { start: 520, duration: 340 },
    boxLock: { start: 560, duration: 500 },
    scaffold: { start: 640, duration: 520 },
    boxData: { start: 760, duration: 200 },
    boxStagger: 100,
    boxTitle: { start: 800, duration: 560 },
    bar: { start: 960, duration: 300 },
    /** Everything above has landed at least 60 ms before. */
    push: 1440,
    /** The camera's flight to the page's station (D37), from the click. */
    flight: { start: 0, duration: 3000 },
    /** The station's own screens start to form, seen from afar. */
    gather: 1050,
    /**
     * From the page's arrival: hold still while the browser swaps pages
     * and draws the new one for the first time (up to 250 ms on a laptop
     * at 125%, measured 2026-12-08).
     */
    still: 260,
    fold: { start: 260, duration: 260 },
    /** The guide lines fold back into the seam with the box (as the intro). */
    scaffoldOut: { start: 260, duration: 260 },
    open: { start: 320, duration: 460 },
    form: 380,
  },
  short: {
    exit: { start: 0, duration: 320 },
    close: { start: 0, duration: 320 },
    tag: { start: 300, duration: 320 },
    push: 760,
    flight: { start: 0, duration: 2000 },
    gather: 600,
    still: 220,
    tagOut: { start: 220, duration: 160 },
    open: { start: 260, duration: 380 },
    form: 300,
  },
  /** A page still loading after the push: the bar's dots blink. */
  wait: { after: 400, blink: 500 },
} as const;

export type CutKind = "full" | "short";

/** The birth's length at a pace, rounded to whole milliseconds. */
export const birthTotal = (pace: number) => Math.round(bootTotal * pace);

/** From the page's arrival: until the new page has formed. */
export function revealTotal(kind: CutKind) {
  return cut[kind].form + birthTotal(bootPace[kind]);
}

/** The whole cut, from the click, when the page is ready in time. */
export function cutTotal(kind: CutKind) {
  return cut[kind].push + revealTotal(kind);
}

/** The intro, from the first paint, until the clock ends it. */
export function introTotal() {
  return intro.total;
}

/**
 * The Station Point (D35, D36), the home page's 3D mark. Its still (the
 * locked mark) is in the page from the first paint, so the card is never
 * empty however slow the network. The 3D waits until the intro and any
 * scene cut have ended, then `mount` more for the tail of the page birth,
 * before it loads (a GPU start-up drops frames, so it never starts during
 * a sequence). Its first frame matches the still exactly, which it then
 * replaces. From there: a beat, then the camera slips off the station
 * point (`open`, a critically damped spring at `openOmega`) while the
 * faces power down to their hairlines (`unfill`) and the projection lines
 * appear; it comes back (`settleOmega`) as the faces fill again in a
 * sweep (`fill`), and locks at about `settle`. Then the pointer may look
 * around (`lookOmega`). Milliseconds, except the spring rates (radians
 * per second).
 */
export const station = {
  mount: 1600,
  open: { start: 500, duration: 1300 },
  unfill: 700,
  fill: { start: 2000, duration: 1400 },
  settle: 4700,
  openOmega: 3,
  settleOmega: 2.6,
  lookOmega: 4.2,
} as const;

/**
 * Flashes over large areas, which WCAG 2.3.1 counts (small elements are
 * below its area threshold): at most three in any one second. Since D33
 * the page birth has none: large parts (the fills, the panels, the
 * sections below) only ramp one way, and the power-on dip is kept to
 * small parts. The cut overlay's flash is small.
 */
export function largeFlashes(sequence: CutKind | "intro"): number[] {
  void sequence;
  return [];
}

/** The most flashes inside any window of `windowMs`. */
export function peakFlashes(times: readonly number[], windowMs = 1000) {
  return times.reduce(
    (peak, start) =>
      Math.max(
        peak,
        times.filter((time) => time >= start && time < start + windowMs).length,
      ),
    0,
  );
}

const kebab = (key: string) =>
  key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/**
 * A time as CSS. `--slowmo` stretches every cinematic time at once: 1 is
 * normal, 4 plays four times slower. Only the scene console (non-production
 * builds) ever sets it. The birth's times are multiplied by `--boot-pace`
 * where boot.css uses them, not here: a custom property is computed where
 * it is declared, so a pace multiplied in on :root could never change for
 * a part of the page (a block born on scroll).
 */
const time = (ms: number) => `calc(${ms}ms * var(--slowmo, 1))`;

function variables(prefix: string, timeline: Timeline) {
  return Object.entries(timeline).flatMap(([key, value]) => {
    const name = `--${prefix}-${kebab(key)}`;
    return typeof value === "number"
      ? [`${name}:${time(value)}`]
      : [
          `${name}-start:${time(value.start)}`,
          `${name}-duration:${time(value.duration)}`,
        ];
  });
}

/** A keyframe offset, as CSS. */
const offset = (ms: number, total: number) =>
  `${Number(((ms / total) * 100).toFixed(3))}%`;

/**
 * The target brackets' life on a block: they appear a little wide and
 * close in on it as a spring settles, hold while it forms, and fade once
 * it is complete. One animation for their whole life (one per property
 * per element keeps it on the compositor). Times from the block's start.
 */
export const seedLife = end(boot.seedOut) - boot.seed.start;

function ghostKeyframes() {
  const at = (ms: number) => offset(ms - boot.seed.start, seedLife);
  return [
    `@keyframes ghost-birth{`,
    `0%{opacity:0;scale:1.06;animation-timing-function:var(--ease-settle)}`,
    `${at(end(boot.seed))}{opacity:1;scale:1}`,
    `${at(boot.seedOut.start)}{opacity:1;scale:1;animation-timing-function:ease-in}`,
    `100%{opacity:0;scale:1}}`,
  ].join("");
}

/**
 * A top edge's light: on as the edge draws, held while it draws, then
 * cooling to nothing, which leaves the edge's own resting colour.
 */
export const lightLife = end(boot.cool) - boot.line.start;

function coolKeyframes() {
  const cool = offset(boot.cool.start - boot.line.start, lightLife);
  return `@keyframes boot-cool{0%,${cool}{opacity:1;animation-timing-function:ease-out}100%{opacity:0}}`;
}

/**
 * Every timing above as CSS custom properties on :root, the two curves,
 * the generated keyframes, the intro's later times over the living space,
 * and the pace of each kind of birth: <html data-boot="full|short"> for a
 * cut or a reload, and a block born as it scrolls into view.
 */
export const choreographyCss = [
  `:root{--boot-pace:${bootPace.intro};--ease-settle:${settleCurve};--ease-glide:${glideCurve};${[
    ...variables("cut-full", cut.full),
    ...variables("cut-short", cut.short),
    `--cut-wait-blink:${time(cut.wait.blink)}`,
    ...variables("intro", intro),
    ...variables("boot", boot),
    `--boot-total:${time(bootTotal)}`,
    `--boot-seed-life:${time(seedLife)}`,
    `--boot-light-life:${time(lightLife)}`,
  ].join(";")}}`,
  ghostKeyframes(),
  coolKeyframes(),
  `:root[data-intro-space]{${variables("intro", {
    form: introSpace.form,
    rest: introSpace.rest,
    total: introSpace.total,
  }).join(";")}}`,
  `:root[data-boot="full"]{--boot-pace:${bootPace.full}}`,
  `:root[data-boot="short"]{--boot-pace:${bootPace.short}}`,
  `[data-reveal="born"]{--boot-pace:${bootPace.reveal}}`,
].join("");
