"use client";

import { useInView } from "motion/react";
import * as m from "motion/react-m";
import { useCallback, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useDevicePixelRatio } from "@/lib/hooks/useDevicePixelRatio";
import { useElementSize } from "@/lib/hooks/useElementSize";
import { useIntroDone } from "@/lib/intro-gate";
import { draw as drawTokens, ease } from "@/lib/motion";
import { useReducedMotionPreference } from "@/lib/motion-preference";
import {
  barRect,
  framePoints,
  toSegmentPaths,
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
  /** Nominal width in CSS px, rounded to whole device pixels (see below). */
  strokeWidth?: 1 | 2;
  /** Thickness of the bars laid along edges, in px. */
  barThickness?: number;
  fill?: keyof typeof fills;
  /** Draw the outline in when the frame first scrolls into view. */
  draw?: boolean;
  as?: "div" | "section" | "article" | "aside" | "header" | "figure";
  className?: string;
  children?: ReactNode;
};

/**
 * Tier 2 frame: measures its element and draws the exact outline in SVG,
 * with corner cuts, notches, tabs and bars from geometry.ts.
 *
 * Crisp at any display scaling (D21). The stroke is a whole number of
 * device pixels, the way browsers draw CSS borders: 1 CSS px becomes 1
 * device pixel at 125% and 150%, and 2 at 200%. Straight segments render
 * with crisp edges so they land on the pixel grid; only the 45-degree
 * diagonals stay anti-aliased.
 *
 * Draw-in (Phase 6): the outline traces itself (`pathLength` 0 to 1) the
 * first time the frame is in view, then the bars fade in. While the intro
 * covers the page it waits, so the drawing is seen (Phase 7). With reduced
 * motion the frame simply appears drawn. Decoration only: the content
 * inside is never hidden or delayed.
 */
export function Frame({
  shape = {},
  tone = "line-strong",
  strokeWidth = 1,
  barThickness = 6,
  fill = "none",
  draw = true,
  as: Tag = "div",
  className,
  children,
}: FrameProps) {
  const [sizeRef, size] = useElementSize<HTMLElement>();
  const viewRef = useRef<HTMLElement | null>(null);
  const ref = useCallback(
    (node: HTMLElement | null) => {
      viewRef.current = node;
      return sizeRef(node);
    },
    [sizeRef],
  );
  const inView = useInView(viewRef, { once: true, amount: drawTokens.amount });
  const introDone = useIntroDone();
  const reduced = useReducedMotionPreference();
  const animated = draw && !reduced;
  const drawn = !animated || (inView && introDone);

  const dpr = useDevicePixelRatio();
  const stroke = Math.max(1, Math.floor(strokeWidth * dpr + 1e-6)) / dpr;
  const inset = stroke / 2;
  const points = size ? framePoints(size.width, size.height, shape, inset) : [];
  const { straight, diagonal } = toSegmentPaths(points);
  const bars = size
    ? (shape.bars ?? [])
        .map((bar) =>
          barRect(size.width, size.height, shape, bar, barThickness, inset),
        )
        .filter((rect): rect is Rect => rect !== null)
    : [];

  const trace = {
    initial: animated ? { pathLength: 0 } : false,
    animate: { pathLength: drawn ? 1 : 0 },
    transition: { duration: drawTokens.duration, ease: ease.outExpo },
  } as const;

  return (
    <Tag ref={ref} className={cn("relative isolate", className)}>
      {size && points.length > 0 && (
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
          {fill !== "none" && (
            // In `style`, not the fill attribute: CSS variables are not
            // reliably resolved inside SVG presentation attributes.
            <path d={toSvgPath(points)} style={{ fill: fills[fill] }} />
          )}
          <m.path
            d={straight}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            strokeLinecap="square"
            shapeRendering="crispEdges"
            {...trace}
          />
          {diagonal && (
            <m.path
              d={diagonal}
              fill="none"
              stroke="currentColor"
              strokeWidth={stroke}
              strokeLinecap="square"
              {...trace}
            />
          )}
          {bars.map((rect, index) => (
            <m.rect
              key={index}
              {...rect}
              fill="currentColor"
              shapeRendering="crispEdges"
              initial={animated ? { opacity: 0 } : false}
              animate={{ opacity: drawn ? 1 : 0 }}
              transition={{
                duration: drawTokens.duration / 2,
                delay: animated ? drawTokens.duration / 2 : 0,
              }}
            />
          ))}
        </svg>
      )}
      {children}
    </Tag>
  );
}
