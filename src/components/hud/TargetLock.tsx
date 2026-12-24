"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { duration } from "@/lib/motion";
import { prefersReducedMotion } from "@/lib/motion-preference";

/** What the marker locks onto. Disabled buttons and hidden inputs are not targets. */
const TARGETS =
  'a[href], button:not(:disabled), [role="button"], summary, select, textarea, input:not([type="hidden"]):not(:disabled)';

/** Never locked: the scene overlay and console, and the menu (a modal in the top layer). */
const IGNORED = "[data-scene-console], .cut, .intro, dialog";

/** The brackets' length (hud.css --lock-arm), in px. */
const ARM = 10;
/** Room around a framed control (a button, a card), and around bare text. */
const PAD_BOX = 6;
const PAD_TEXT = { x: 12, y: 9 };
/** On acquire, the brackets start this much wider and close in. */
const SPREAD = 8;
/** Taller than this, a target is a block (a card): frame all of it. */
const BLOCK = 72;

const ms = (seconds: number) => Math.round(seconds * 1000);

/**
 * The box the brackets frame, centred on what the eye reads. A control
 * with its own frame (a button, a card, a field) is framed whole. A bare
 * link (the header's) is framed around what shows in it: its text, icons
 * and visible marks. Its own box also holds room for marks that are not
 * showing (another page's transparent square), which would pull the
 * brackets off centre. A list's row between hairlines is framed whole too
 * (data-lock).
 */
function frameOf(target: Element) {
  const box = target.getBoundingClientRect();
  const whole = { rect: box, pad: { x: PAD_BOX, y: PAD_BOX } };
  if (
    box.height > BLOCK ||
    target.matches(".hud-outline, [data-lock], input, select, textarea") ||
    target.querySelector(":scope > .hud-outline")
  )
    return whole;

  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  // Under 2 px is text hidden for screen readers only (sr-only): unseen.
  const take = (rect: DOMRect) => {
    if (rect.width < 2 || rect.height < 2) return;
    left = Math.min(left, rect.left);
    top = Math.min(top, rect.top);
    right = Math.max(right, rect.right);
    bottom = Math.max(bottom, rect.bottom);
  };
  const range = document.createRange();
  const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue;
    range.selectNodeContents(node);
    take(range.getBoundingClientRect());
  }
  // Icons, and small marks that are showing (the current page's red
  // square): part of what the eye reads. A transparent mark is not.
  target.querySelectorAll("svg, img, span:empty").forEach((mark) => {
    if (
      mark.matches("span") &&
      getComputedStyle(mark).backgroundColor === "rgba(0, 0, 0, 0)"
    )
      return;
    take(mark.getBoundingClientRect());
  });
  if (left === Infinity) return whole;
  return {
    rect: new DOMRect(left, top, right - left, bottom - top),
    pad: PAD_TEXT,
  };
}

/**
 * The target lock (D32, the owner's request, 2026-12-08; refined after
 * review: no label, centred). When the pointer is over anything
 * clickable, four bone brackets close in on it from slightly wider, with
 * one soft flicker, and glide from target to target. They leave while the
 * page scrolls and come back when it stops.
 *
 * One fixed layer for the whole site, so no component needs changing.
 * Keyboard focus keeps its own brackets (CLAUDE.md: corner brackets mark
 * focus), and a focused target gets no second set. Only on devices with a
 * real pointer. Every part moves by transform or opacity: the brackets'
 * travel is a CSS transition, the flicker a Web Animation. Reduced motion:
 * the brackets appear in place. Decoration: hidden from screen readers,
 * never in the pointer's way.
 */
export function TargetLock() {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const release = useRef<() => void>(() => {});

  // A new page: whatever was locked has gone with the old one.
  useEffect(() => {
    release.current();
  }, [pathname]);

  useEffect(() => {
    const marker = root.current;
    if (!marker || !matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;
    const flicker = marker.firstElementChild as HTMLElement;
    const corners = [...marker.querySelectorAll<HTMLElement>("[data-corner]")];
    let current: Element | null = null;
    let pointer = { x: -1, y: -1 };
    let scrollTimer = 0;

    const place = (target: Element, spread: number) => {
      const { rect, pad } = frameOf(target);
      const left = rect.left - pad.x - spread;
      const top = rect.top - pad.y - spread;
      const right = rect.right + pad.x + spread - ARM;
      const bottom = rect.bottom + pad.y + spread - ARM;
      const spots = [
        [left, top],
        [right, top],
        [left, bottom],
        [right, bottom],
      ];
      corners.forEach((corner, index) => {
        const [x, y] = spots[index];
        corner.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
    };

    const lock = (target: Element) => {
      const reduced = prefersReducedMotion();
      if (current && !reduced) {
        // Already locked on something: glide to the new target.
        marker.dataset.travel = "";
        place(target, 0);
      } else {
        delete marker.dataset.travel;
        place(target, reduced ? 0 : SPREAD);
        if (!reduced) {
          void marker.offsetWidth;
          marker.dataset.travel = "";
          place(target, 0);
          flicker.animate(
            [
              { opacity: 0 },
              { opacity: 1, offset: 0.4 },
              { opacity: 0.5, offset: 0.6 },
              { opacity: 1 },
            ],
            { duration: ms(duration.control), easing: "linear" },
          );
        }
      }
      marker.dataset.on = "";
      current = target;
    };

    const unlock = () => {
      delete marker.dataset.on;
      delete marker.dataset.travel;
      current = null;
    };
    release.current = unlock;

    const targetAt = (element: Element | null) => {
      // The intro plays over a page that has not formed yet.
      if (document.documentElement.dataset.intro) return null;
      const target = element?.closest?.(TARGETS) ?? null;
      if (!target || target.closest(IGNORED)) return null;
      if (target.matches(":focus-visible")) return null;
      return target;
    };

    const onOver = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      const target = targetAt(event.target as Element | null);
      if (!target) {
        if (current) unlock();
        return;
      }
      if (target !== current) lock(target);
    };
    const onMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
    };
    const onLeave = () => unlock();
    // The page moves under a fixed marker: leave while it scrolls, and
    // re-acquire whatever is under the pointer once it stops.
    const onScroll = () => {
      if (current) unlock();
      clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        const target = targetAt(
          document.elementFromPoint(pointer.x, pointer.y),
        );
        if (target) lock(target);
      }, ms(duration.control));
    };

    const options = { passive: true } as const;
    document.addEventListener("pointerover", onOver, options);
    document.addEventListener("pointermove", onMove, options);
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, options);
    window.addEventListener("resize", unlock, options);
    document.addEventListener("focusin", unlock);
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", unlock);
      document.removeEventListener("focusin", unlock);
      clearTimeout(scrollTimer);
    };
  }, []);

  return (
    <div ref={root} aria-hidden="true" className="target-lock hud-print-hidden">
      <div className="target-lock-glitch">
        <span data-corner className="target-lock-corner" />
        <span data-corner className="target-lock-corner" />
        <span data-corner className="target-lock-corner" />
        <span data-corner className="target-lock-corner" />
      </div>
    </div>
  );
}
