"use client";

import { ViewTransition, type ReactNode } from "react";
import { pageReady, sceneCleanup } from "@/lib/cut-store";
import { CUT_TRANSITION } from "@/lib/scenes";

/**
 * The view transition has started and its snapshots exist: the new page
 * is in. The returned cleanup runs when the transition is over.
 */
function onEnter() {
  pageReady();
  return sceneCleanup();
}

/** No class for a cut's navigation: the cut's overlay does the work. */
const scene = { [CUT_TRANSITION]: "none", default: "scene" };

/**
 * One page's content, as a scene for the transitions between pages (D24,
 * D29, D31).
 *
 * <ViewTransition> is React's bridge to the browser's View Transitions
 * API. Next.js runs every navigation as a React transition, so when a
 * page appears (enter) or leaves (exit), React snapshots the old and new
 * page and the CSS classes below animate them (transitions.css). Pages
 * Next.js keeps hidden in <Activity> count too: showing one enters,
 * hiding one exits.
 *
 * - A scene cut's navigation carries the transition type "cut": the page
 *   gets no class, so its snapshots never animate. The cut's overlay
 *   covers the swap, and the page is born live afterwards (boot.css).
 * - Any other navigation (reduced motion): the "scene" class, a short
 *   crossfade.
 * - `default="none"`: nothing else animates this wrapper. A filter change
 *   on /work updates the page in place and stays instant.
 * - The single <div> makes the whole page one snapshot, and is the element
 *   a cut's exit moves (data-scene-page, cut-store.ts).
 *
 * A Client Component only for the callback: the page inside it is still
 * rendered on the server. Wrap each page.tsx, not a layout: layouts
 * persist across navigation, so they never enter or exit.
 */
export function Scene({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={scene} exit={scene} default="none" onEnter={onEnter}>
      <div data-scene-page="">{children}</div>
    </ViewTransition>
  );
}
