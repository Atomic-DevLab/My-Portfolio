/*
  The cinematic sequences: the intro, the scene cuts between pages and the
  page assembly. CSS runs them (src/app/boot.css, transitions.css); this
  file is the one source of their timing (CLAUDE.md Motion rule 6, through
  src/lib/motion.ts).

  D31 (2026-12-08), after the owner's review of D30 and the "Three FUIs /
  Platonic Dialogs" reference: one grammar for every sequence, slower, so
  each stage reads.

    line -> shell -> scaffold -> data -> signal -> lock

  A line draws across the dark. A screen unfolds from it and its target
  brackets lock on. Guide lines reach out to the side spaces. The page is
  born there: its halves arrive from deep space as tilted screens, their
  frames unfold, the data resolves, the red signal switches on last. Then
  the screens swing flat into the page and lock with one short jolt.

  The root layout turns these numbers into CSS custom properties
  (`choreographyCss`), so CSS and the scripts that switch states read the
  same values. choreography.test.ts checks the rules: readability, the
  order of the stages, and flash safety.

  Times are milliseconds from the start of the sequence.
*/

export type Span = { readonly start: number; readonly duration: number };
type Timeline = Readonly<Record<string, Span | number>>;

export const end = (span: Span) => span.start + span.duration;

/**
 * The page assembly (D31): how a page is born, in the order a HUD screen
 * boots. Times count from its --boot-delay and are multiplied by its pace
 * (`bootPace`): the intro plays it in full, a cut faster.
 *
 * - ghost, slab: each plane's target brackets lock on, and the plane shows
 *   as a dim glass screen (wide screens).
 * - plate, trace, corners: each frame's fill unfolds from its centre line,
 *   then its edges trace and its cut corners close.
 * - slice, flick, scan, line, node, sweep: the data resolves. Headings
 *   lock in from misregistered slices, small parts flick on in a cascade
 *   (--bi), paragraphs scan in, lines draw, the ID card is swept.
 * - signal: the red parts switch on last.
 * - planeIn, planeSettle: in a cut or a reload, the planes arrive in the
 *   side spaces and swing flat while the page forms (the intro holds them
 *   there longer, `intro.settle`).
 * - rest: everything below the first screen.
 */
export const boot = {
  ghost: { start: 0, duration: 560 },
  plate: { start: 160, duration: 440 },
  trace: { start: 260, duration: 560 },
  corners: { start: 760, duration: 180 },
  slice: { start: 380, duration: 640 },
  flick: { start: 440, duration: 240 },
  /** Between the parts of a cascade (--bi on each part). */
  stagger: 95,
  scan: { start: 760, duration: 560 },
  line: { start: 600, duration: 620 },
  node: { start: 1180, duration: 240 },
  sweep: { start: 980, duration: 900 },
  signal: { start: 1560, duration: 280 },
  backdrop: { start: 0, duration: 700 },
  planeIn: { start: 0, duration: 560 },
  planeSettle: { start: 460, duration: 1460 },
  rest: { start: 1720, duration: 320 },
} as const;

/** The furthest place in any cascade (--bi): the ID card's last row. */
export const CASCADE_MAX = 9;

/** The whole assembly at pace 1, until its last part has landed. */
export const bootTotal = 2140;

/**
 * How fast each kind of assembly plays (a multiplier on `boot`): the intro
 * on a wide screen in full, a phone's intro and the cuts faster.
 */
export const bootPace = {
  intro: 1,
  introCompact: 0.55,
  full: 0.72,
  short: 0.45,
} as const;

export type BootKind = "full" | "short";

/**
 * The intro (D31). Once per session, on the session's first page; any key,
 * click or tap skips it. All times count from the first paint, and the
 * whole sequence is one CSS timeline, so nothing restyles the page while
 * it moves.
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
  /** The page's planes arrive from deep space into the side spaces. */
  planes: { start: 1400, duration: 780 },
  /** The page assembly in the planes starts here (its --boot-delay). */
  form: 1580,
  fold: { start: 3580, duration: 280 },
  flight: { start: 3580, duration: 640 },
  header: { start: 3680, duration: 440 },
  headerStagger: 60,
  /** The planes swing flat into the page and lock. */
  settle: { start: 3720, duration: 760 },
  scaffoldOut: { start: 3660, duration: 460 },
  /** A phone, or a page without planes: the veil lifts, the page forms. */
  veil: { start: 3580, duration: 260 },
  /** Below the first screen, the backdrop: in once the planes land. */
  rest: { start: 4260, duration: 360 },
  /** The whole intro, from the first paint. */
  total: 4860,
  /** Reduced motion: the finished box shows this long, then fades. */
  hold: 400,
  fade: 320,
  /** Any input: the overlay fades this fast. */
  skip: 180,
} as const;

/**
 * Scene cuts (D31). A cut starts at the click: the old page jitters and
 * recedes while two covers close over it to a seam, the destination's box
 * unfolds from the seam and boots (full), or a tag flicks on it (short).
 * At `push`, with nothing on screen moving, the new page is requested;
 * the browser swaps pages while the screen is still, so the swap never
 * stutters. Once the page is in, the reveal: the box folds, the covers
 * open, and the new page is born in the side spaces (the assembly, from
 * `form`, at the cut's pace).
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
    /**
     * From the page's arrival: hold still while the browser swaps pages
     * and draws the new one for the first time (up to 250 ms on a laptop
     * at 125%, measured 2026-12-08).
     */
    still: 260,
    fold: { start: 260, duration: 260 },
    open: { start: 320, duration: 460 },
    form: 380,
  },
  short: {
    exit: { start: 0, duration: 320 },
    close: { start: 0, duration: 320 },
    tag: { start: 300, duration: 320 },
    push: 760,
    still: 220,
    tagOut: { start: 220, duration: 160 },
    open: { start: 260, duration: 380 },
    form: 300,
  },
  /** A page still loading after the push: the bar's dots blink. */
  wait: { after: 400, blink: 500 },
} as const;

export type CutKind = "full" | "short";

/** From the page's arrival: until the new page has formed. */
export function revealTotal(kind: CutKind) {
  return cut[kind].form + Math.round(bootTotal * bootPace[kind]);
}

/** The whole cut, from the click, when the page is ready in time. */
export function cutTotal(kind: CutKind) {
  return cut[kind].push + revealTotal(kind);
}

/** From the page's arrival: when the guide lines fade (the planes lock). */
export function scaffoldOut(kind: CutKind): Span {
  const lock = end(boot.planeSettle) * bootPace[kind];
  return { start: cut[kind].form + Math.round(lock) - 320, duration: 420 };
}

/** The intro, from the first paint, until the clock ends it. */
export function introTotal() {
  return intro.total;
}

/** Loops while the page rests: data packets travelling along the traces. */
export const ambient = {
  /** One cycle; a packet travels for the first 30% of it, then rests. */
  packet: 8000,
} as const;

/**
 * Flashes over large areas, which WCAG 2.3.1 counts (small elements are
 * below its area threshold): at most three in any one second. The planes
 * flick on once as they arrive (both at the same moment), and the title
 * plate's bone plate flickers as it slides in. Cut times assume the page
 * was ready right at the push.
 */
export function largeFlashes(sequence: CutKind | "intro"): number[] {
  if (sequence === "intro") {
    return [intro.planes.start + intro.planes.duration * 0.15];
  }
  const pace = bootPace[sequence];
  const arrival = cut[sequence].push + cut[sequence].form;
  return [
    arrival + boot.planeIn.duration * 0.15 * pace,
    arrival + (boot.plate.start + boot.plate.duration * 0.55) * pace,
  ];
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
 * builds) ever sets it. The assembly's times are also multiplied by
 * `--boot-pace`, set per kind of assembly (below).
 */
const time = (ms: number, paced = false) =>
  paced
    ? `calc(${ms}ms * var(--slowmo, 1) * var(--boot-pace, 1))`
    : `calc(${ms}ms * var(--slowmo, 1))`;

function variables(prefix: string, timeline: Timeline, paced = false) {
  return Object.entries(timeline).flatMap(([key, value]) => {
    const name = `--${prefix}-${kebab(key)}`;
    return typeof value === "number"
      ? [`${name}:${time(value, paced)}`]
      : [
          `${name}-start:${time(value.start, paced)}`,
          `${name}-duration:${time(value.duration, paced)}`,
        ];
  });
}

/*
  Whole-life keyframes for the planes and their target brackets.

  Chrome runs an animation on the compositor (smooth while the page is
  busy loading or rendering) only if it is the only animation on that
  property of that element (measured 2026-12-08: a second animation on
  the same property sends both to the main thread). So a plane does not
  get an arrival and a settle animation: it gets one animation that
  arrives, holds and settles, its keyframe offsets computed here from the
  timeline. The poses come from each plane's custom properties (boot.css).
  Times are ms from the plane's arrival.
*/

/** A keyframe offset, as CSS. */
const offset = (ms: number, total: number) =>
  `${Number(((ms / total) * 100).toFixed(3))}%`;

export type PlaneLife = {
  /** When the plane reaches its pose in the side space. */
  inEnd: number;
  /** When its target brackets start to lock on. */
  lockStart: number;
  settleStart: number;
  settleDuration: number;
  /**
   * Flat, but still animating, until here: the end of the whole sequence.
   * When an animation on a layer ends, the browser folds the layer back
   * into the page and redraws that part of it (up to 280 ms, measured
   * 2026-12-08). Held until nothing else moves, the redraw is unseen. The
   * plane's glass and brackets are held just as long, for the same reason.
   */
  holdUntil: number;
};

/** The intro: arrive with the planes, hold while the page forms, settle. */
export const introPlane: PlaneLife = {
  inEnd: intro.planes.duration,
  lockStart: intro.form + boot.ghost.start - intro.planes.start,
  settleStart: intro.settle.start - intro.planes.start,
  settleDuration: intro.settle.duration,
  holdUntil: intro.total - intro.planes.start,
};

/** A cut or a reload: arrive, then swing flat while the page forms. */
export const bootPlane: PlaneLife = {
  inEnd: end(boot.planeIn) - boot.planeIn.start,
  lockStart: boot.ghost.start - boot.planeIn.start,
  settleStart: boot.planeSettle.start - boot.planeIn.start,
  settleDuration: boot.planeSettle.duration,
  holdUntil: bootTotal - boot.planeIn.start,
};

export const lifeSpan = (life: PlaneLife) =>
  Math.max(life.holdUntil, life.settleStart + life.settleDuration);

const step = "animation-timing-function:steps(1,end)";

/** The plane: from deep space, to its pose, flat, the lock, held. */
function planeKeyframes(name: string, life: PlaneLife, settleEase: string) {
  const total = lifeSpan(life);
  const reach = Math.min(life.inEnd, life.settleStart);
  const settle = (fraction: number) =>
    offset(life.settleStart + life.settleDuration * fraction, total);
  return [
    `@keyframes ${name}{`,
    `0%{transform:var(--plane-deep);animation-timing-function:var(--ease-out-expo)}`,
    reach < life.settleStart
      ? `${offset(reach, total)}{transform:var(--plane-pose)}`
      : "",
    `${offset(life.settleStart, total)}{transform:var(--plane-pose);animation-timing-function:${settleEase}}`,
    `${settle(0.88)}{transform:var(--plane-flat);${step}}`,
    `${settle(0.92)}{transform:var(--plane-lock);${step}}`,
    `${settle(0.96)}{transform:var(--plane-lock-back);${step}}`,
    `${settle(1)},100%{transform:none}}`,
  ].join("");
}

/** The glass: there while the page forms, gone in the swing's first 40%. */
function slabKeyframes(name: string, life: PlaneLife) {
  const total = lifeSpan(life);
  const settle = (fraction: number) =>
    offset(life.settleStart + life.settleDuration * fraction, total);
  return `@keyframes ${name}{0%,${settle(0)}{opacity:1}${settle(0.4)},100%{opacity:0}}`;
}

/** The brackets: lock on as the page starts to form, go as it locks. */
function ghostKeyframes(name: string, life: PlaneLife) {
  const total = lifeSpan(life);
  const lock = (fraction: number) =>
    offset(life.lockStart + boot.ghost.duration * fraction, total);
  const settle = (fraction: number) =>
    offset(life.settleStart + life.settleDuration * fraction, total);
  return [
    `@keyframes ${name}{`,
    `0%,${lock(0)}{opacity:0;scale:1.14;animation-timing-function:var(--ease-out-expo)}`,
    `${lock(0.12)}{opacity:1}`,
    `${lock(0.7)}{opacity:1;scale:1;${step}}`,
    `${lock(0.78)}{opacity:0.3;${step}}`,
    `${lock(0.86)}{opacity:1;scale:1}`,
    `${settle(0.85)}{opacity:1}`,
    `${settle(1)},100%{opacity:0;scale:1}}`,
  ].join("");
}

/**
 * Every timing above as CSS custom properties on :root, and the pace of
 * each kind of assembly: <html data-boot="full|short"> for a cut or a
 * reload, and a phone's intro (below 64rem, where the planes stay flat).
 * Then the planes' and brackets' whole-life keyframes.
 */
export const choreographyCss = [
  `:root{--boot-pace:${bootPace.intro};${[
    ...variables("cut-full", cut.full),
    ...variables("cut-short", cut.short),
    `--cut-full-scaffold-out-start:${time(scaffoldOut("full").start)}`,
    `--cut-full-scaffold-out-duration:${time(scaffoldOut("full").duration)}`,
    `--cut-wait-blink:${time(cut.wait.blink)}`,
    ...variables("intro", intro),
    ...variables("boot", boot, true),
    ...variables("ambient", ambient),
    `--boot-total:${time(bootTotal, true)}`,
    `--intro-plane-span:${time(lifeSpan(introPlane))}`,
    `--boot-plane-span:${time(lifeSpan(bootPlane), true)}`,
  ].join(";")}}`,
  planeKeyframes("plane-intro", introPlane, "var(--ease-in-out-heavy)"),
  planeKeyframes("plane-boot", bootPlane, "var(--ease-out-strong)"),
  slabKeyframes("slab-intro", introPlane),
  slabKeyframes("slab-boot", bootPlane),
  ghostKeyframes("ghost-intro", introPlane),
  ghostKeyframes("ghost-boot", bootPlane),
  `:root[data-boot="full"]{--boot-pace:${bootPace.full}}`,
  `:root[data-boot="short"]{--boot-pace:${bootPace.short}}`,
  `@media (width < 64rem){:root[data-intro]{--boot-pace:${bootPace.introCompact}}}`,
].join("");
