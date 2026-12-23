import { intro, introSpace } from "./choreography";
import { ease } from "./motion";

/*
  The intro's boot script (D24; formation since D30, D31). It runs inline in
  <head>, before the first paint and long before React, so:

  - It decides whether the intro plays (first page of the session only)
    and marks <html data-intro> before anything is drawn: no flash.
  - The whole timeline is CSS (transitions.css, boot.css), one timeline
    from the first paint. Nothing switches state halfway: a state change
    on <html> restyles the whole page, and that is what made the D29
    intro stutter on the way out.
  - It measures where the mark lands (the header's mark) as soon as the
    page is laid out, and again when the fonts arrive, and flies the mark
    there with the Web Animations API (a FLIP animation: First, Last,
    Invert, Play). The flight is pinned to the intro's clock, so it keeps
    the CSS timeline. Why not a CSS animation reading measured variables:
    the compositor keeps the keyframes it started with, so a variable set
    after the start never reaches the screen.
  - It ends the intro when the overlay's clock animation ends. Tied to an
    animation rather than a timer, it stays in step with the CSS even when
    the page is busy, and it pauses with the scene console.
  - Without the intro, it starts the page assembly (<html data-boot>,
    D31), after the same still beat.

  The function is turned into a string below, so it cannot use imports or
  anything outside itself: the values it needs arrive as one argument.
*/

type BootConfig = {
  key: string;
  /** Milliseconds: the longer of the intro's two versions. */
  total: number;
  /** The still beat after the first paint, before anything moves. */
  still: number;
  flight: { start: number; duration: number };
  /** The flight's curve, as CSS. */
  ease: string;
  hold: number;
  fade: number;
  skip: number;
  /** Non-production builds: honour the scene console's slow motion. */
  console: boolean;
};

function boot(config: BootConfig) {
  const root = document.documentElement;
  let slow = 1;
  if (config.console) {
    try {
      slow = Number(sessionStorage.getItem("scene-slowmo")) || 1;
    } catch {
      // No storage: normal speed.
    }
    if (slow !== 1) root.style.setProperty("--slowmo", String(slow));
  }
  // Without the intro, the page is born at the short pace, after the
  // still beat that covers the browser's startup.
  const startPage = () => {
    root.style.setProperty("--boot-delay", `${config.still * slow}ms`);
    root.dataset.boot = "short";
  };
  try {
    if (sessionStorage.getItem(config.key)) return startPage();
    sessionStorage.setItem(config.key, "1");
  } catch {
    // No storage, no way to show it only once: skip the intro.
    return startPage();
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
    removeEventListener("animationend", onEnd, true);
    delete root.dataset.intro;
    delete root.dataset.introSpace;
  };

  const leave = (state: string, ms: number) => {
    if (leaving) return;
    leaving = true;
    root.dataset.intro = state;
    timers.push(window.setTimeout(done, ms * slow));
  };

  function skip(event: Event) {
    // The scene console's own controls never skip.
    const target = event.target as Element | null;
    if (target?.closest?.("[data-scene-console]")) return;
    leave("skip", config.skip);
  }

  function onEnd(event: AnimationEvent) {
    if (event.animationName === "intro-clock") done();
  }

  // Where the mark lands: the header's mark, as laid out. The header is
  // still dropping in when this first runs, so its offset is taken out.
  let flight: Animation | undefined;
  const measure = () => {
    const mark = document.querySelector("[data-intro-mark]");
    const target = document.querySelector("[data-brand-mark]");
    const header = target?.closest(".site-header");
    const clock = document.querySelector(".intro-clock")?.getAnimations()[0];
    if (!mark || !target || !header || !root.dataset.intro) return;
    const from = mark.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const lift = header.getBoundingClientRect().top;
    const x = to.left + to.width / 2 - (from.left + from.width / 2);
    const y = to.top - lift + to.height / 2 - (from.top + from.height / 2);
    flight?.cancel();
    flight = mark.animate(
      [
        { transform: "none" },
        {
          transform: `translate(${x}px, ${y}px) scale(${to.width / from.width})`,
        },
      ],
      {
        delay: config.flight.start * slow,
        duration: config.flight.duration * slow,
        easing: config.ease,
        fill: "forwards",
      },
    );
    if (clock?.startTime != null) flight.startTime = clock.startTime;
  };

  events.forEach((name) =>
    addEventListener(name, skip, { capture: true, passive: true }),
  );
  if (reduced) {
    timers.push(
      window.setTimeout(() => leave("fade", config.fade), config.hold * slow),
    );
    return;
  }
  addEventListener("animationend", onEnd, true);
  document.addEventListener("DOMContentLoaded", () =>
    requestAnimationFrame(measure),
  );
  document.fonts?.ready.then(() => requestAnimationFrame(measure));
  // Failsafe: if the clock never reports (a script error elsewhere), the
  // intro still ends. The scene console's pause holds it.
  const failsafe = () => {
    if (root.dataset.scenePaused !== undefined)
      timers.push(window.setTimeout(failsafe, 500));
    else done();
  };
  timers.push(window.setTimeout(failsafe, (config.total + 1500) * slow));
}

export const INTRO_KEY = "intro";

export const introScript = `(${boot.toString()})(${JSON.stringify({
  key: INTRO_KEY,
  total: Math.max(intro.total, introSpace.total),
  still: intro.still,
  flight: intro.flight,
  ease: `cubic-bezier(${ease.inOutHeavy.join(", ")})`,
  hold: intro.hold,
  fade: intro.fade,
  skip: intro.skip,
  console: process.env.VERCEL_ENV !== "production",
} satisfies BootConfig)})`;
