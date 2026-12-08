"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { previewCut, restartBoot, setSlowmo } from "@/lib/cut-store";
import { INTRO_KEY } from "@/lib/intro-script";
import { cn } from "@/lib/cn";

/*
  The scene console (D30): a review tool for the cinematic layer, in
  non-production builds only (the root layout leaves it out of
  production). Open it with ?scenes on any page; it stays open for the
  tab's session; ?scenes=off closes it.

  - Play any scene on the page you are on: the intro (reloads the page
    with the intro armed), the full and short cuts, the page boot.
  - Slow motion: every cinematic time is multiplied by --slowmo
    (src/lib/choreography.ts), so a whole sequence plays slower, delays
    included. It survives the intro's reload.
  - Pause and step: freezes every running animation (Web Animations API)
    and moves them a frame or 100 ms at a time, in final-speed time.

  Its own clicks never skip a scene (intro-script.ts and SceneDirector
  ignore [data-scene-console]). It is a tool, not the site: it is never
  shown to visitors.
*/

const OPEN_KEY = "scene-console";
const SLOWMO_KEY = "scene-slowmo";
const SPEEDS = [
  { label: "1x", slowmo: 1 },
  { label: "1/2", slowmo: 2 },
  { label: "1/4", slowmo: 4 },
  { label: "1/10", slowmo: 10 },
] as const;
/** One frame of the finished experience, in ms. */
const FRAME = 1000 / 60;

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

function read(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch {
    // Storage blocked: the console still works for this page.
  }
  notify();
}

const isOpen = () => read(OPEN_KEY) === "1";
const currentSlowmo = () => Number(read(SLOWMO_KEY)) || 1;
const isPaused = () =>
  document.documentElement.dataset.scenePaused !== undefined;

function setPaused(paused: boolean) {
  const root = document.documentElement;
  for (const animation of document.getAnimations()) {
    if (paused) animation.pause();
    else if (animation.playState === "paused") animation.play();
  }
  if (paused) root.dataset.scenePaused = "";
  else delete root.dataset.scenePaused;
  notify();
}

/** Moves every animation by `ms` of final-speed time. */
function step(ms: number) {
  if (!isPaused()) setPaused(true);
  const delta = ms * currentSlowmo();
  for (const animation of document.getAnimations()) {
    animation.pause();
    const now = Number(animation.currentTime ?? 0);
    animation.currentTime = Math.max(0, now + delta);
  }
}

function replayIntro() {
  write(INTRO_KEY, null);
  scrollTo(0, 0);
  location.reload();
}

function Control({
  active = false,
  onClick,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "border px-2 py-1 type-micro",
        active
          ? "border-bone bg-bone text-void"
          : "border-line-strong text-bone hover:border-bone",
      )}
    >
      {children}
    </button>
  );
}

export function SceneConsole() {
  const open = useSyncExternalStore(subscribe, isOpen, () => false);
  const slowmo = useSyncExternalStore(subscribe, currentSlowmo, () => 1);
  const paused = useSyncExternalStore(subscribe, isPaused, () => false);
  const clock = useRef<HTMLSpanElement>(null);
  const startedAt = useRef(0);

  // ?scenes opens the console, ?scenes=off closes it.
  useEffect(() => {
    const flag = new URLSearchParams(location.search).get("scenes");
    if (flag === "off") write(OPEN_KEY, null);
    else if (flag !== null) write(OPEN_KEY, "1");
    setSlowmo(currentSlowmo());
  }, []);

  // The scene clock: time since the last play, at final speed. Written
  // straight to the DOM ten times a second, so it costs nearly nothing
  // while a scene runs.
  useEffect(() => {
    if (!open) return;
    const timer = window.setInterval(() => {
      if (!clock.current || isPaused()) return;
      const ms = (performance.now() - startedAt.current) / currentSlowmo();
      clock.current.textContent = `${Math.round(ms)} ms`;
    }, 100);
    return () => clearInterval(timer);
  }, [open]);

  if (!open) return null;

  const play = (start: () => void) => {
    if (isPaused()) setPaused(false);
    startedAt.current = performance.now();
    start();
  };

  const speed = (factor: number) => {
    write(SLOWMO_KEY, factor === 1 ? null : String(factor));
    setSlowmo(factor);
  };

  return (
    <section
      data-scene-console
      aria-label="Scene console"
      className="fixed bottom-3 left-3 z-90 grid max-w-[calc(100vw-1.5rem)] gap-2 border border-line-strong bg-panel-raised p-3 font-mono text-bone"
    >
      <div className="flex items-center justify-between gap-4 type-micro text-steel">
        <span>Scenes</span>
        <span ref={clock} className="text-bone">
          0 ms
        </span>
        <button
          type="button"
          onClick={() => write(OPEN_KEY, null)}
          className="text-steel hover:text-bone"
        >
          Close
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Control onClick={replayIntro}>Intro</Control>
        <Control onClick={() => play(() => previewCut("full", "/work/nexus"))}>
          Full cut
        </Control>
        <Control onClick={() => play(() => previewCut("short", "/work"))}>
          Short cut
        </Control>
        <Control onClick={() => play(() => restartBoot(0, "full"))}>
          Boot
        </Control>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {SPEEDS.map((option) => (
          <Control
            key={option.label}
            active={slowmo === option.slowmo}
            onClick={() => speed(option.slowmo)}
          >
            {option.label}
          </Control>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Control active={paused} onClick={() => setPaused(!paused)}>
          {paused ? "Resume" : "Pause"}
        </Control>
        <Control onClick={() => step(-FRAME)}>-1f</Control>
        <Control onClick={() => step(FRAME)}>+1f</Control>
        <Control onClick={() => step(100)}>+100ms</Control>
      </div>
    </section>
  );
}
