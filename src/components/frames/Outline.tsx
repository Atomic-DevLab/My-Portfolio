import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Corner } from "./geometry";

const tones = {
  line: "text-line",
  "line-strong": "text-line-strong",
  steel: "text-steel",
  bone: "text-bone",
  accent: "text-accent",
  /** Leave the colour to the caller's text-* class (hover, focus, error). */
  inherit: "",
} as const;

// The colour .hud-fill paints, cut to the corners (hud.css).
const fills = {
  none: "",
  void: "[--fill:var(--color-void)]",
  glass: "[--fill:var(--color-glass)]",
  panel: "[--fill:var(--color-panel)]",
  "panel-raised": "[--fill:var(--color-panel-raised)]",
  bone: "[--fill:var(--color-bone)]",
} as const;

// The four diagonals, in a 1 × 1 box stretched over each corner's square.
const diagonals: Record<Corner, readonly [number, number, number, number]> = {
  tl: [0, 1, 1, 0],
  tr: [0, 0, 1, 1],
  br: [1, 0, 0, 1],
  bl: [1, 1, 0, 0],
};

/** Which edges carry a heavy bar (hud.css): "top", "right", "foot". */
export type Heavy = "top" | "right" | "foot" | "top right" | "top foot";

export type OutlineProps = {
  as?: "div" | "section" | "article" | "aside" | "figure" | "span" | "li";
  /** Corner cuts, in px of a 16 px rem. A breakpoint class can override them, e.g. `md:[--cut-tr:6rem]`. */
  cuts?: Partial<Record<Corner, number>>;
  tone?: keyof typeof tones;
  fill?: keyof typeof fills;
  heavy?: Heavy;
  className?: string;
  style?: CSSProperties;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  children?: ReactNode;
};

/**
 * A crisp hairline box with 45-degree cut corners (D26), drawn in CSS: four
 * border edges and one SVG diagonal per corner (src/app/hud.css). Unlike
 * the measured SVG Frame, it needs no JavaScript and is in the server HTML,
 * so panels never pop in after the page loads.
 *
 * The fill and the lines sit on a decoration layer behind the content and
 * hidden from screen readers. `tone` colours the lines only, so text inside
 * keeps its own colour; with tone="inherit" the lines take the frame's
 * text-* class instead, for states such as hover and error.
 */
/** The cut sizes as the CSS variables the frame parts read (hud.css). They
 *  are in rem, so they grow with the page on a large screen (globals.css). */
export function outlineVars(cuts: Partial<Record<Corner, number>>) {
  const rem = (px: number) => `${px / 16}rem`;
  return {
    ...(cuts.tl ? { "--cut-tl": rem(cuts.tl) } : {}),
    ...(cuts.tr ? { "--cut-tr": rem(cuts.tr) } : {}),
    ...(cuts.br ? { "--cut-br": rem(cuts.br) } : {}),
    ...(cuts.bl ? { "--cut-bl": rem(cuts.bl) } : {}),
  } as CSSProperties;
}

/**
 * The frame's parts alone: fill, four edges, four diagonals, behind the
 * content. For an element that must be something else (a link, a
 * button) yet wear the frame: give it `hud-outline relative isolate`
 * and `outlineVars(cuts)`, and render this inside it.
 */
export function OutlineArt({
  tone = "line-strong",
  fill = "none",
  heavy,
  className,
  fillClassName,
}: {
  tone?: keyof typeof tones;
  fill?: keyof typeof fills;
  heavy?: Heavy;
  className?: string;
  fillClassName?: string;
}) {
  return (
    <span
      aria-hidden="true"
      data-heavy={heavy}
      className={cn("hud-art", tones[tone], className)}
    >
      {fill !== "none" && (
        <span className={cn("hud-fill", fills[fill], fillClassName)} />
      )}
      <span className="hud-edge hud-edge-top" />
      <span className="hud-edge hud-edge-right" />
      <span className="hud-edge hud-edge-bottom" />
      <span className="hud-edge hud-edge-left" />
      {/* One layer for the four diagonals, so the page birth fades them in
          as one part: a corner without a cut has no size, and fading it
          alone would change nothing visible (boot.css). */}
      <span className="hud-corners">
        {(Object.keys(diagonals) as Corner[]).map((corner) => {
          const [x1, y1, x2, y2] = diagonals[corner];
          return (
            <svg
              key={corner}
              className={`hud-corner hud-corner-${corner}`}
              viewBox="0 0 1 1"
              preserveAspectRatio="none"
              focusable="false"
            >
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          );
        })}
      </span>
    </span>
  );
}

export function Outline({
  as: Tag = "div",
  cuts = {},
  tone = "line-strong",
  fill = "none",
  heavy,
  className,
  style,
  children,
  ...rest
}: OutlineProps) {
  return (
    <Tag
      className={cn("hud-outline relative isolate", className)}
      style={{ ...outlineVars(cuts), ...style }}
      {...rest}
    >
      <OutlineArt tone={tone} fill={fill} heavy={heavy} />
      {children}
    </Tag>
  );
}

/** One 45-degree hairline across its box, e.g. a step in a line. */
export function Diagonal({
  rising = true,
  className,
}: {
  /** Bottom-left to top-right; false runs top-left to bottom-right. */
  rising?: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={cn("hud-diagonal absolute", className)}
      viewBox="0 0 1 1"
      preserveAspectRatio="none"
    >
      <line
        x1={0}
        y1={rising ? 1 : 0}
        x2={1}
        y2={rising ? 0 : 1}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
