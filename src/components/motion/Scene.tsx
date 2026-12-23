import type { ReactNode } from "react";

/**
 * One page's content, as a scene (D24, D31, D37): the element a cut's exit
 * moves, and that a page without a cut fades in on (cut-store.ts,
 * SceneDirector).
 *
 * Until D37 it was wrapped in React's <ViewTransition>. The browser freezes
 * the whole screen for 60 to 140 ms while it captures pages for one, and
 * the camera flight behind the pages cannot stop, so page changes are plain
 * DOM swaps now, choreographed around the flight. Wrap each page.tsx, not a
 * layout: layouts persist across navigation.
 */
export function Scene({ children }: { children: ReactNode }) {
  return <div data-scene-page="">{children}</div>;
}
