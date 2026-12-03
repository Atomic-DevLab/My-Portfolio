import { ViewTransition, type ReactNode } from "react";

/**
 * One page's content, as a scene for the cut between pages (D24).
 *
 * <ViewTransition> is React's bridge to the browser's View Transitions
 * API. Next.js runs every navigation as a React transition, so when a
 * page appears (enter) or leaves (exit), React snapshots the old and new
 * page and the CSS classes below animate them (transitions.css). Pages
 * Next.js keeps hidden in <Activity> count too: showing one enters,
 * hiding one exits.
 *
 * - `default="none"`: nothing else animates this wrapper. A filter change
 *   on /work updates the page in place and stays instant.
 * - The single <div> makes the whole page one snapshot. With several
 *   top-level children, each would animate on its own.
 *
 * Wrap each page.tsx, not a layout: layouts persist across navigation,
 * so they never enter or exit.
 */
export function Scene({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="scene" exit="scene" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
