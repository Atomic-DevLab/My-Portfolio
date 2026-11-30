"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useElementSize } from "@/lib/hooks/useElementSize";
import {
  barRect,
  framePoints,
  toSvgPath,
  type FrameShape,
  type Rect,
} from "./geometry";

const tones = {
  line: "text-line",
  "line-strong": "text-line-strong",
  bone: "text-bone",
  accent: "text-accent",
} as const;

const fills = {
  none: "none",
  void: "var(--color-void)",
  panel: "var(--color-panel)",
  "panel-raised": "var(--color-panel-raised)",
} as const;

type FrameProps = {
  shape?: FrameShape;
  tone?: keyof typeof tones;
  strokeWidth?: 1 | 2;
  /** Thickness of the bars laid along edges, in px. */
  barThickness?: number;
  fill?: keyof typeof fills;
  as?: "div" | "section" | "article" | "aside" | "header" | "figure";
  className?: string;
  children?: ReactNode;
};

/**
 * Tier 2 frame: measures its element and draws the exact outline in SVG,
 * with corner cuts, notches, tabs and bars from geometry.ts.
 *
 * The outline appears just after hydration, once the element is measured.
 * It is absolutely positioned, so that causes no layout shift, and it reads
 * as the interface booting up. Phase 6 animates the stroke drawing in.
 *
 * `isolate` plus `-z-10` keeps the SVG behind the content inside this box.
 * Tabs with a negative depth stick out of the box: leave room around it.
 */
export function Frame({
  shape = {},
  tone = "line-strong",
  strokeWidth = 1,
  barThickness = 6,
  fill = "none",
  as: Tag = "div",
  className,
  children,
}: FrameProps) {
  const [ref, size] = useElementSize<HTMLElement>();
  const inset = strokeWidth / 2;

  const outline = size
    ? toSvgPath(framePoints(size.width, size.height, shape, inset))
    : "";
  const bars = size
    ? (shape.bars ?? [])
        .map((bar) =>
          barRect(size.width, size.height, shape, bar, barThickness, inset),
        )
        .filter((rect): rect is Rect => rect !== null)
    : [];

  return (
    <Tag ref={ref} className={cn("relative isolate", className)}>
      {size && outline && (
        <svg
          aria-hidden="true"
          focusable="false"
          className={cn(
            "pointer-events-none absolute inset-0 -z-10 overflow-visible",
            tones[tone],
          )}
          width={size.width}
          height={size.height}
        >
          <path
            d={outline}
            // In `style`, not the fill attribute: CSS variables are not
            // reliably resolved inside SVG presentation attributes.
            style={{ fill: fills[fill] }}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinejoin="miter"
          />
          {bars.map((rect, index) => (
            <rect key={index} {...rect} fill="currentColor" />
          ))}
        </svg>
      )}
      {children}
    </Tag>
  );
}
