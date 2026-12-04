"use client";

import { useInView } from "motion/react";
import * as m from "motion/react-m";
import { useCallback, useRef, useState, type ReactNode } from "react";
import { ease, reveal } from "@/lib/motion";

type RevealProps = {
  children: ReactNode;
  /** Seconds to wait, e.g. index × reveal.stagger in a grid. */
  delay?: number;
  className?: string;
};

/**
 * A block that rises and fades in as it scrolls into view.
 *
 * Content first (CLAUDE.md rule 9): the server HTML shows the block
 * normally. When the page loads, a block that is already on screen is left
 * alone. Only a block below the fold is hidden, while still off screen,
 * and then revealed as the visitor reaches it. Nothing above the fold ever
 * waits for JavaScript, and without JavaScript everything stays visible.
 *
 * Transform and opacity only. With reduced motion the rise is dropped by
 * MotionConfig and the fade remains.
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

  const hidden = waiting && !inView;

  return (
    <m.div
      ref={attach}
      data-reveal=""
      className={className}
      initial={false}
      animate={
        hidden
          ? { opacity: 0, y: reveal.distance, transition: { duration: 0 } }
          : {
              opacity: 1,
              y: 0,
              transition: {
                duration: reveal.duration,
                ease: ease.outExpo,
                delay,
              },
            }
      }
    >
      {children}
    </m.div>
  );
}
