"use client";

import { useSyncExternalStore } from "react";

/*
  The device pixel ratio changes when the page is zoomed or moved to another
  screen. A media query for the current ratio fires "change" when that
  happens; we then listen for the new ratio.
*/
function subscribe(onChange: () => void) {
  let query: MediaQueryList | null = null;
  const listen = () => {
    query?.removeEventListener("change", handle);
    query = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    query.addEventListener("change", handle);
  };
  const handle = () => {
    listen();
    onChange();
  };
  listen();
  return () => query?.removeEventListener("change", handle);
}

/**
 * Screen pixels per CSS pixel: 1 at 100% scaling, 1.25 at 125%, 2 on most
 * phones. 1 during server rendering.
 */
export function useDevicePixelRatio() {
  return useSyncExternalStore(
    subscribe,
    () => window.devicePixelRatio,
    () => 1,
  );
}
