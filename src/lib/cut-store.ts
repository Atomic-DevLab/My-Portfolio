import { cut, revealTotal, type BootKind, type CutKind } from "./choreography";
import { ease } from "./motion";
import { flyTo } from "./space-store";

/*
  The scene cut's state (D31), shared by the components that drive it.

    idle -> cover -> (push) -> reveal -> idle

  - cover: from the click (SceneDirector arms it, and holds the link's
    navigation back). The old page loses its signal and goes dark, and the
    camera behind it takes off for the next page's station (D37). A seam
    sweeps the screen and the destination's box boots on it. The flight is
    drawn in a worker and everything else here is on the compositor.
  - push: once the box has booted, the new page is requested (router.push,
    prefetched at the click). The page assembly is restarted here too:
    both restyle the whole document, and only the flight, on its own
    thread, is moving then.
  - reveal: once the new page is in (SceneDirector reports it), the box
    folds and the page is born as the camera settles.

  The state is marked on the overlay element itself (data-cut, full or
  short; data-cut-state, cover or reveal; data-cut-wait), which boot.css
  reads. Marking <html> instead would make the browser restyle the whole
  page at the click.
*/

type CutState = "idle" | "cover" | "reveal";

/** A cut that never sees its page (a navigation that failed) ends here. */
const FAILSAFE_MS = 10_000;

let state: CutState = "idle";
let kind: CutKind = "full";
let path = "/";
let pushed = false;
let ready = false;
let navigate: (() => void) | null = null;
/** The old page's exit (Web Animations on its wrapper and the footer). */
let leaving: Animation[] = [];
let timers: number[] = [];
/** Counts armed cuts, so a finished transition never clears a newer one's scene. */
let generation = 0;
/** The scene console's slow motion (1 = normal), for the timers here. */
let slowmo = 1;
const listeners = new Set<() => void>();

const root = () => document.documentElement;
const ms = (value: number) => `${Math.max(0, Math.round(value))}ms`;
const heavy = `cubic-bezier(${ease.inOutHeavy.join(", ")})`;

type Marks = Partial<Record<"cut" | "cutState" | "cutWait", string>>;

/** Marks the overlay (SceneHud) with the cut's state; undefined clears. */
function mark(attributes: Marks) {
  const overlay = document.querySelector<HTMLElement>(".cut");
  if (!overlay) return;
  for (const key of ["cut", "cutState", "cutWait"] as const) {
    if (!(key in attributes)) continue;
    const value = attributes[key];
    if (value === undefined) delete overlay.dataset[key];
    else overlay.dataset[key] = value;
  }
}

function clearTimers() {
  timers.forEach(clearTimeout);
  timers = [];
}

/** The page on screen: Next.js keeps visited pages mounted, but hidden. */
export function currentPage() {
  return [...document.querySelectorAll<HTMLElement>("[data-scene-page]")].find(
    (page) => page.checkVisibility?.() ?? page.offsetParent !== null,
  );
}

/**
 * The old page loses its signal: two hard sideways jumps, then it goes
 * dark over the space. One Web Animation on each part, transform and
 * opacity only, so nothing else restyles. No scale: when a scale
 * animation ends, the browser redraws the whole scaled page at its new
 * size, a 20 to 30 ms stall (measured 2026-12-08).
 */
function leavePage(cutKind: CutKind) {
  // The footer stands outside the page, and a link near it is followed with
  // both on screen.
  const parts = [
    currentPage(),
    document.querySelector<HTMLElement>("[data-site-footer]"),
  ].filter((part) => part != null);
  // It runs until the push, holding at the end: when an animation on a
  // layer this large ends, the browser redraws the whole page (20 to
  // 30 ms), and only the still push can hide that.
  const { push, exit } = cut[cutKind];
  const at = (ms: number) => ms / push;
  // Followed from the open menu: the page is out of sight (space.css), and
  // must not come back as the menu closes.
  const behindMenu = document.querySelector("dialog[open]") !== null;
  const gone: Keyframe[] = [{ opacity: 0 }, { opacity: 0 }];
  const frames: Keyframe[] = [
    { offset: 0, transform: "none", opacity: 1, easing: "steps(1, end)" },
    {
      offset: at(exit.duration * 0.07),
      transform: "translateX(-12px)",
      opacity: 1,
      easing: "steps(1, end)",
    },
    {
      offset: at(exit.duration * 0.14),
      transform: "translateX(8px)",
      opacity: 0.55,
      easing: "steps(1, end)",
    },
    {
      offset: at(exit.duration * 0.21),
      transform: "none",
      opacity: 1,
      easing: heavy,
    },
    { offset: at(exit.duration), transform: "none", opacity: 0 },
    { offset: 1, transform: "none", opacity: 0 },
  ];
  return parts.map((part) =>
    part.animate(behindMenu ? gone : frames, {
      duration: push * slowmo,
      fill: "forwards",
    }),
  );
}

/** The old page is gone (or hidden): its exit must not stay on it. */
function releasePage() {
  leaving.forEach((animation) => animation.cancel());
  leaving = [];
}

/**
 * Plays the page assembly again, starting `delay` ms from now (its parts
 * wait hidden until then), at the pace of `bootKind`. Removing the
 * attribute ends the assembly's animations and adding it back starts them
 * fresh, so pages kept mounted by Next.js (D16) are born again too. The
 * flush in between restyles the whole document: call this only when
 * nothing on screen moves.
 */
export function restartBoot(delay = 0, bootKind: BootKind = "full") {
  const element = root();
  // The new page waits unseen until its birth (space.css).
  element.dataset.bootBy = "cut";
  if (element.dataset.boot) {
    delete element.dataset.boot;
    void element.offsetWidth;
  }
  element.style.setProperty("--boot-delay", ms(delay));
  element.dataset.boot = bootKind;
}

/**
 * A link to another page was followed: the cut covers the page now, and
 * `go` navigates once the screen is still. Without `go` (a preview), the
 * current page is born again instead.
 */
export function armCut(destination: string, cutKind: CutKind, go?: () => void) {
  clearTimers();
  // A change of mind while the old page is already gone: it stays gone.
  const gone = state === "cover" && !ready && leaving.length > 0;
  if (!gone) releasePage();
  if (state !== "idle") {
    // A new destination mid-cut: the overlay starts over. Only the
    // overlay restyles.
    mark({ cut: undefined, cutState: undefined, cutWait: undefined });
    void document.querySelector<HTMLElement>(".cut")?.offsetWidth;
  }
  generation += 1;
  path = destination;
  kind = cutKind;
  state = "cover";
  pushed = false;
  ready = false;
  navigate = go ?? null;
  if (!gone) leaving = leavePage(cutKind);
  const { flight, gather } = cut[cutKind];
  if (go)
    flyTo({
      path: destination,
      duration: flight.duration * slowmo,
      gather: gather * slowmo,
    });
  mark({ cut: cutKind, cutState: "cover", cutWait: undefined });
  // The box shows the destination only later: render it once the seam
  // is moving on the compositor, so React's work never delays their
  // first frame.
  const armed = generation;
  requestAnimationFrame(() =>
    window.setTimeout(() => {
      if (generation === armed) listeners.forEach((listener) => listener());
    }),
  );
  timers.push(
    window.setTimeout(push, cut[cutKind].push * slowmo),
    window.setTimeout(() => {
      pushed = true;
      pageReady();
    }, FAILSAFE_MS * slowmo),
  );
}

function push() {
  if (state !== "cover" || pushed) return;
  pushed = true;
  // Marks for DevTools and `npm run scenes -- cutframes`.
  performance.mark("cut-push");
  restartBoot(cut[kind].form * slowmo, kind);
  timers.push(
    window.setTimeout(() => {
      if (!ready) mark({ cutWait: "" });
    }, cut.wait.after * slowmo),
  );
  if (navigate) navigate();
  else requestAnimationFrame(pageReady);
}

/**
 * The new page is in (SceneDirector, once its path has rendered). The
 * reveal starts: its first moments are still, while the browser finishes
 * swapping the pages.
 */
export function pageReady() {
  if (state !== "cover" || ready || !pushed) return;
  ready = true;
  performance.mark("cut-ready");
  releasePage();
  state = "reveal";
  mark({ cutState: "reveal", cutWait: undefined });
  timers.push(window.setTimeout(finish, revealTotal(kind) * slowmo));
}

function finish() {
  clearTimers();
  releasePage();
  state = "idle";
  navigate = null;
  mark({ cut: undefined, cutState: undefined, cutWait: undefined });
}

/**
 * Any input during a cut fast-forwards it (CLAUDE.md Motion rule 2): if
 * the new page has not been requested yet it is requested now, and the
 * page shows finished, without its assembly.
 */
export function skipCut() {
  if (state === "idle") return;
  if (!pushed) {
    pushed = true;
    navigate?.();
  }
  delete root().dataset.boot;
  finish();
}

/** Cancels the cut, without navigating (back and forward). */
export function endCut() {
  if (state !== "idle") finish();
}

/** True once a cut has asked for its page (it can no longer be undone). */
export function cutPushed() {
  return state !== "idle" && pushed;
}

/** True while a cut is running (the cover or the reveal). */
export function cutRunning() {
  return state !== "idle";
}

/** True once a cut has requested its page and waits for it to render. */
export function cutWaitingForPage() {
  return state === "cover" && pushed && !ready;
}

/** Plays a cut over the current page, without navigating (lab, console). */
export function previewCut(cutKind: CutKind, destination: string) {
  armCut(destination, cutKind);
}

/**
 * Slow motion for every cinematic time (the scene console, non-production
 * builds): sets --slowmo, which every choreography time is multiplied by,
 * and stretches the timers here to match. 1 is normal speed.
 */
export function setSlowmo(factor: number) {
  slowmo = factor;
  const element = root();
  if (factor === 1) element.style.removeProperty("--slowmo");
  else element.style.setProperty("--slowmo", String(factor));
}

/* For useSyncExternalStore: the destination path SceneHud renders. */
export function subscribeCut(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const cutPath = () => path;
export const serverCutPath = () => "/";
