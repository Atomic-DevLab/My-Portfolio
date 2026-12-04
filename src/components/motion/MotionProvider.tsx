"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import type { ReactNode } from "react";
import { useMotionSetting } from "@/lib/motion-preference";

/**
 * Motion for the whole site.
 *
 * - LazyMotion loads only the animation feature set (no drag or layout
 *   animations), and `strict` makes any heavy `motion.*` component a build
 *   error: animated components use the light `m.*` ones.
 * - MotionConfig turns transforms off when the operating system asks for
 *   reduced motion ("user"), or always when the site toggle does. Opacity
 *   still fades, so reduced mode keeps short crossfades (CLAUDE.md rule 7).
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const setting = useMotionSetting();
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion={setting === "reduced" ? "always" : "user"}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
