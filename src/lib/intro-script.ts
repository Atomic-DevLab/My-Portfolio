import { duration, intro } from "./motion";

/*
  The intro's boot script (D24). It runs inline in <head>, before the first
  paint and long before React, so:

  - It decides whether the intro plays (first page of the session only)
    and marks <html data-intro> before anything is drawn: no flash.
  - The timeline is CSS (transitions.css). This script only switches the
    state at the right moments: play -> exit -> done, or skip on any input.
  - At "exit" it measures the large mark and the header's mark and sets
    CSS variables, so CSS can fly one onto the other (a FLIP animation:
    First, Last, Invert, Play).

  The function is turned into a string below, so it cannot use imports or
  anything outside itself: the values it needs arrive as one argument.
*/

type BootConfig = {
  key: string;
  /** Milliseconds. */
  exitAt: number;
  exit: number;
  hold: number;
  fade: number;
  skip: number;
};

function boot(config: BootConfig) {
  const root = document.documentElement;
  try {
    if (sessionStorage.getItem(config.key)) return;
    sessionStorage.setItem(config.key, "1");
  } catch {
    // No storage, no way to show it only once: skip the intro.
    return;
  }

  const reduced =
    root.dataset.motion === "reduced" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.dataset.intro = reduced ? "still" : "play";

  const events = ["keydown", "pointerdown", "wheel", "touchstart"];
  const timers: number[] = [];
  let leaving = false;

  const done = () => {
    timers.forEach(clearTimeout);
    events.forEach((name) => removeEventListener(name, skip, true));
    delete root.dataset.intro;
    ["--intro-x", "--intro-y", "--intro-s"].forEach((name) =>
      root.style.removeProperty(name),
    );
  };

  const leave = (state: string, ms: number) => {
    if (leaving) return;
    leaving = true;
    timers.forEach(clearTimeout);
    root.dataset.intro = state;
    timers.push(window.setTimeout(done, ms));
  };

  function skip() {
    leave("skip", config.skip);
  }

  const exit = () => {
    const mark = document.querySelector("[data-intro-mark]");
    const target = document.querySelector("[data-brand-mark]");
    if (!mark || !target) return leave("skip", config.skip);
    const from = mark.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    root.style.setProperty(
      "--intro-x",
      `${to.left + to.width / 2 - (from.left + from.width / 2)}px`,
    );
    root.style.setProperty(
      "--intro-y",
      `${to.top + to.height / 2 - (from.top + from.height / 2)}px`,
    );
    root.style.setProperty("--intro-s", `${to.width / from.width}`);
    leave("exit", config.exit);
  };

  events.forEach((name) =>
    addEventListener(name, skip, { capture: true, passive: true }),
  );
  if (reduced)
    timers.push(
      window.setTimeout(() => leave("fade", config.fade), config.hold),
    );
  else timers.push(window.setTimeout(exit, config.exitAt));
}

const ms = (seconds: number) => Math.round(seconds * 1000);

export const INTRO_KEY = "intro";

export const introScript = `(${boot.toString()})(${JSON.stringify({
  key: INTRO_KEY,
  exitAt: ms(intro.draw + intro.fill),
  exit: ms(intro.exit),
  hold: ms(intro.hold),
  fade: ms(duration.panel),
  skip: ms(duration.control),
} satisfies BootConfig)})`;
