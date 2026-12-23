"use client";

import { useInView } from "motion/react";
import {
  useCallback,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { reveal } from "@/lib/motion";

/** How far a block at the very edge of the screen is turned towards the
 *  middle while it swings into place, in degrees (space.css, `hang`). */
const YAW = 26;

/** How far away the eye is from a swinging block, in px, and for a wide
 *  block, in its own widths. */
const LENS = { least: 1024, widths: 2 };

type RevealProps = {
  children: ReactNode;
  /** Seconds to wait, e.g. index × reveal.stagger in a grid. */
  delay?: number;
  className?: string;
};

/**
 * A block below the fold that is born as it scrolls into view (D33): the
 * same birth as the first screen (boot.css), at its own pace. Its frames
 * draw their lit edge and extrude, then their content fades up.
 *
 * Content first (CLAUDE.md rule 9): the server HTML shows the block
 * normally. When the page loads, a block that is already on screen is left
 * to the page's own birth. Only a block below the fold waits, unseen
 * (data-reveal="wait"), while still off screen, and is born ("born") as the
 * visitor reaches it. Nothing above the fold ever waits for JavaScript,
 * and without JavaScript everything stays visible.
 *
 * A block that waited also hangs in the space behind the page (D37): while
 * it comes up from the lower edge it is tilted back and turned towards the
 * middle, as if the blocks hung on the inside of a wide curve, and it stands
 * flat by the time it can be read. That part follows the scroll, not a clock
 * (space.css, `hang`).
 *
 * CSS does the motion: switching the attribute starts the block's
 * animations, which only restyles the block. In reduced motion the block
 * crossfades in instead.
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [waiting, setWaiting] = useState(false);
  const inView = useInView(ref, { once: true, amount: reveal.amount });

  // Runs when React attaches the element, before the first paint.
  const attach = useCallback((node: HTMLDivElement | null) => {
    ref.current = node;
    if (!node) return;
    const { left, width, top } = node.getBoundingClientRect();
    if (top > window.innerHeight) setWaiting(true);
    const side = ((left + width / 2) / window.innerWidth) * 2 - 1;
    node.style.setProperty("--yaw", `${(-side * YAW).toFixed(1)}deg`);
    const lens = Math.max(LENS.least, width * LENS.widths);
    node.style.setProperty("--lens", `${Math.round(lens)}px`);
  }, []);

  const state = waiting ? (inView ? "born" : "wait") : "";

  return (
    <div
      ref={attach}
      data-reveal={state}
      className={className}
      style={
        delay
          ? ({
              "--reveal-delay": `calc(${Math.round(delay * 1000)}ms * var(--slowmo, 1))`,
            } as CSSProperties)
          : undefined
      }
    >
      {children}
    </div>
  );
}
