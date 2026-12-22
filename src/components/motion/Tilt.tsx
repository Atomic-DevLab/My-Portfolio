"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/motion-preference";

/** How far a card turns, in degrees, and how far its picture slides, in px. */
const LEAN = 5;
const SLIDE = 7;
/** Cards larger than this turn less, so their ends don't travel further. */
const LARGE = 420;

/**
 * Cards turn to face the pointer, like screens on a loose mount (D37), and
 * the picture in one lies a little deeper than its frame. Any element with
 * `data-tilt` takes part, and `data-tilt-deep` inside it is what lies
 * deeper (space.css has their transitions, so letting go is as soft as
 * leaning in).
 *
 * One listener for the whole site: a card needs no JavaScript of its own.
 * Only transforms change. Only with a real pointer, and never in reduced
 * motion. It draws nothing itself.
 */
export function Tilt() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let card: HTMLElement | null = null;
    let deep: HTMLElement | null = null;
    /** The card's place on the page when it lay flat. */
    let place = { x: 0, y: 0, w: 1, h: 1 };
    let pointer = { x: 0, y: 0 };
    let frame = 0;

    const draw = () => {
      frame = 0;
      if (!card) return;
      const side = (at: number) => Math.max(-1, Math.min(1, at * 2 - 1));
      const x = side((pointer.x - place.x) / place.w);
      const y = side((pointer.y - place.y) / place.h);
      const lean = (size: number) => LEAN * Math.min(1, LARGE / size);
      card.style.transform = `perspective(60rem) rotateX(${(-y * lean(place.h)).toFixed(2)}deg) rotateY(${(x * lean(place.w)).toFixed(2)}deg)`;
      if (deep)
        deep.style.transform = `translate(${(-x * SLIDE).toFixed(1)}px, ${(-y * SLIDE).toFixed(1)}px) scale(1.045)`;
    };

    const leave = () => {
      card?.style.removeProperty("transform");
      deep?.style.removeProperty("transform");
      card = deep = null;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const over =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>("[data-tilt]")
          : null;
      if (over !== card) {
        leave();
        if (over && !prefersReducedMotion()) {
          card = over;
          deep = over.querySelector<HTMLElement>("[data-tilt-deep]");
          const box = over.getBoundingClientRect();
          place = {
            x: box.x + scrollX,
            y: box.y + scrollY,
            w: box.width,
            h: box.height,
          };
        }
      }
      if (!card) return;
      pointer = { x: event.pageX, y: event.pageY };
      if (!frame) frame = requestAnimationFrame(draw);
    };

    addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      leave();
      removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);
  return null;
}
