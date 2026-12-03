"use client";

import { useSyncExternalStore } from "react";

/*
  While the intro covers the page, the page's own entrances (frames
  drawing in, a label decoding) wait, so the visitor sees them as the
  intro panel slides away instead of finished behind it. The boot script
  marks <html data-intro> with the intro's state; "play" and "still"
  mean the page is still covered.
*/

function covered() {
  const state = document.documentElement.dataset.intro;
  return state === "play" || state === "still";
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-intro"],
  });
  return () => observer.disconnect();
}

/** False while the intro still covers the page. */
export function useIntroDone() {
  return useSyncExternalStore(
    subscribe,
    () => !covered(),
    () => true,
  );
}
