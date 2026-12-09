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
    if (node && node.getBoundingClientRect().top > window.innerHeight) {
      setWaiting(true);
    }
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
