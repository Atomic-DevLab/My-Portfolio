"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  armCut,
  cutPushed,
  cutRunning,
  cutWaitingForPage,
  endCut,
  pageReady,
  skipCut,
} from "@/lib/cut-store";
import { prefersReducedMotion } from "@/lib/motion-preference";
import {
  CUT_TRANSITION,
  sceneFor,
  sectionOf,
  skipActiveTransition,
} from "@/lib/scenes";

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
function internalUrl(event: MouseEvent): URL | null {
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
  return url.origin === location.origin ? url : null;
}

/**
 * Directs the scene cuts between pages (D24, D29, D31). Renders nothing.
 *
 * - A link to another page: the link's own navigation is held back
 *   (preventDefault, before next/link sees the click), the route is
 *   prefetched, and the cut starts at once (cut-store.ts). The cut
 *   navigates itself once the screen is still, with the transition type
 *   "cut", so the page snapshots never animate (transitions.css).
 *   Full for a section not seen this session, short for a repeat.
 * - Reduced motion: no cut. The link navigates as usual and the pages
 *   crossfade (<html data-scene="reduced">).
 * - Back and forward swap at once, with no cut; a cut still playing is
 *   cancelled.
 * - No dead time: any key, click, wheel or touch during a cut fast-
 *   forwards it. A click on a link (the header's, above the overlay)
 *   starts a cut to that destination instead.
 * - When the new path has rendered, it tells the cut, which reveals it.
 * - Focus: if the focused element was on the old page, focus moves to
 *   <main>, so the next Tab starts at the top of the new page.
 */
export function SceneDirector() {
  const pathname = usePathname();
  const router = useRouter();
  const routerRef = useRef(router);
  const firstRender = useRef(true);

  useEffect(() => {
    routerRef.current = router;
  }, [router]);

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
    if (cutWaitingForPage()) pageReady();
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
      const url = internalUrl(event);
      if (!url) return;
      // The same page (a filter, an anchor) updates in place: no cut. One
      // picked during a cut that has not navigated yet cancels it: the
      // visitor stays.
      if (url.pathname === location.pathname) {
        if (cutRunning() && !cutPushed()) endCut();
        return;
      }
      const scene = sceneFor(
        url.pathname,
        readVisited(),
        prefersReducedMotion(),
      );
      if (scene === "reduced") {
        root.dataset.scene = scene;
        endCut();
        return;
      }
      event.preventDefault();
      const href = url.pathname + url.search + url.hash;
      armCut(url.pathname, scene, () =>
        routerRef.current.push(href, { transitionTypes: [CUT_TRANSITION] }),
      );
      // Ready by the push (links in view are prefetched already). After
      // the cut has started, so it never delays the first frame.
      requestAnimationFrame(() =>
        window.setTimeout(() => routerRef.current.prefetch(href)),
      );
    };
    // Back and forward swap pages at once (D24): Next.js runs them
    // outside a React transition, and a phone's swipe-back already
    // animates. A cut still playing is cancelled.
    const onPopState = () => {
      delete root.dataset.scene;
      endCut();
    };
    // The scene console's own controls (non-production builds) never skip.
    const fromConsole = (event: Event) =>
      (event.target as Element | null)?.closest?.("[data-scene-console]");
    // A link pressed (pointer or touch) during a cut: its click starts a
    // cut to it instead. Keys always fast-forward: the focused element is
    // often the link just followed, and Enter on a link fast-forwards and
    // then follows it.
    const onLink = (event: Event) =>
      cutRunning() && (event.target as Element | null)?.closest?.("a[href]");
    const onPointerDown = (event: Event) => {
      if (fromConsole(event) || onLink(event)) return;
      retarget = skipActiveTransition();
      skipCut();
    };
    const onTouch = (event: Event) => {
      if (fromConsole(event) || onLink(event)) return;
      skipActiveTransition();
      skipCut();
    };
    const onInput = (event: Event) => {
      if (fromConsole(event)) return;
      skipActiveTransition();
      skipCut();
    };

    const options = { capture: true, passive: true } as const;
    document.addEventListener("click", onClick, { capture: true });
    document.addEventListener("pointerdown", onPointerDown, options);
    document.addEventListener("keydown", onInput, options);
    document.addEventListener("wheel", onInput, options);
    document.addEventListener("touchstart", onTouch, options);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("pointerdown", onPointerDown, options);
      document.removeEventListener("keydown", onInput, options);
      document.removeEventListener("wheel", onInput, options);
      document.removeEventListener("touchstart", onTouch, options);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  return null;
}
