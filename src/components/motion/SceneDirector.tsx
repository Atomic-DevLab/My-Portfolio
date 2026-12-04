"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion-preference";
import { sceneFor, sectionOf, skipActiveTransition } from "@/lib/scenes";

const VISITED_KEY = "scenes";

function readVisited(): Set<string> {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(VISITED_KEY) ?? "[]"));
  } catch {
    return new Set();
  }
}

function remember(section: string) {
  const visited = readVisited();
  visited.add(section);
  try {
    sessionStorage.setItem(VISITED_KEY, JSON.stringify([...visited]));
  } catch {
    // Storage can be blocked: every visit then plays the full cut.
  }
}

/** The internal page a click would open, or null if the browser handles it. */
function internalPath(event: MouseEvent): string | null {
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return null;
  const link = (event.target as Element | null)?.closest?.("a[href]");
  if (!(link instanceof HTMLAnchorElement)) return null;
  if ((link.target && link.target !== "_self") || link.hasAttribute("download"))
    return null;
  const url = new URL(link.href);
  return url.origin === location.origin ? url.pathname : null;
}

/**
 * Directs the scene cuts between pages (D24). Renders nothing.
 *
 * The cut itself is a native view transition. React starts it on every
 * route change because each page is wrapped in <Scene>, and CSS in
 * transitions.css animates it. This component only sets the stage:
 *
 * - Full or short: before a link navigates, it marks <html> with
 *   data-scene="full" for a section not seen this session, "short" for a
 *   repeat, or "reduced". Back and forward always count as repeats.
 * - No dead time: any key, click, wheel or touch during a cut jumps it
 *   to the end.
 * - A click during a cut lands on <html> (the browser hit-tests the
 *   transition overlay), so after jumping to the end it is passed on to
 *   the link now under the pointer.
 * - Focus: if the focused element was on the old page, focus moves to
 *   <main>, so the next Tab starts at the top of the new page.
 */
export function SceneDirector() {
  const pathname = usePathname();
  const firstRender = useRef(true);

  useEffect(() => {
    remember(sectionOf(pathname));
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const focused = document.activeElement;
    if (
      !focused ||
      focused === document.body ||
      !(focused as HTMLElement).checkVisibility?.()
    ) {
      document.getElementById("main")?.focus({ preventScroll: true });
    }
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    let retarget = false;

    const onClick = (event: MouseEvent) => {
      if (retarget) {
        retarget = false;
        if (event.target === root) {
          const link = document
            .elementFromPoint(event.clientX, event.clientY)
            ?.closest("a[href]");
          if (link instanceof HTMLAnchorElement) {
            event.preventDefault();
            link.click();
            return;
          }
        }
      }
      const path = internalPath(event);
      if (path) {
        root.dataset.scene = sceneFor(
          path,
          readVisited(),
          prefersReducedMotion(),
        );
      }
    };
    const onPopState = () => {
      root.dataset.scene = prefersReducedMotion() ? "reduced" : "short";
    };
    const onPointerDown = () => {
      retarget = skipActiveTransition();
    };
    const onInput = () => {
      skipActiveTransition();
    };

    const options = { capture: true, passive: true } as const;
    document.addEventListener("click", onClick, { capture: true });
    document.addEventListener("pointerdown", onPointerDown, options);
    document.addEventListener("keydown", onInput, options);
    document.addEventListener("wheel", onInput, options);
    document.addEventListener("touchstart", onInput, options);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("pointerdown", onPointerDown, options);
      document.removeEventListener("keydown", onInput, options);
      document.removeEventListener("wheel", onInput, options);
      document.removeEventListener("touchstart", onInput, options);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  return null;
}
