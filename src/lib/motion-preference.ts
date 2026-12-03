"use client";

import { useSyncExternalStore } from "react";

/*
  The site's own motion setting, combined with the operating system's
  `prefers-reduced-motion`. Either one asking for less motion wins.

  The setting is saved in localStorage and mirrored on <html> as
  data-motion="reduced". An inline script in the root layout applies it
  before the first paint, so a reload never flashes full motion, and the
  CSS `motion-safe:` variant reads the same attribute (globals.css).
*/

export type MotionSetting = "full" | "reduced";

const KEY = "motion";
const listeners = new Set<() => void>();

function readSetting(): MotionSetting {
  try {
    return localStorage.getItem(KEY) === "reduced" ? "reduced" : "full";
  } catch {
    return "full";
  }
}

function osReduces() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** For event handlers: true when either setting asks for less motion. */
export function prefersReducedMotion() {
  return readSetting() === "reduced" || osReduces();
}

function apply(setting: MotionSetting) {
  if (setting === "reduced")
    document.documentElement.dataset.motion = "reduced";
  else delete document.documentElement.dataset.motion;
}

export function setMotionSetting(setting: MotionSetting) {
  try {
    localStorage.setItem(KEY, setting);
  } catch {
    // Storage can be blocked; the setting then lasts for this page only.
  }
  apply(setting);
  listeners.forEach((listener) => listener());
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  // Another tab changed the setting.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    apply(readSetting());
    onChange();
  };
  listeners.add(onChange);
  query.addEventListener("change", onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    query.removeEventListener("change", onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** The site setting alone, for the toggle. "full" during server rendering. */
export function useMotionSetting() {
  return useSyncExternalStore(subscribe, readSetting, () => "full" as const);
}

/** True when the site setting or the operating system asks for less motion. */
export function useReducedMotionPreference() {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => false);
}
