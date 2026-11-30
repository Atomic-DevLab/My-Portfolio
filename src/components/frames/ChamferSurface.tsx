import { cn } from "@/lib/cn";
import { chamferClipPath, insetCut, type Corner } from "./geometry";

export const chamferSizes = {
  xs: "var(--chamfer-xs)",
  sm: "var(--chamfer-sm)",
  md: "var(--chamfer-md)",
  lg: "var(--chamfer-lg)",
  xl: "var(--chamfer-xl)",
} as const;

export type ChamferSize = keyof typeof chamferSizes;

const fills = {
  void: "bg-void",
  panel: "bg-panel",
  "panel-raised": "bg-panel-raised",
  bone: "bg-bone",
  accent: "bg-accent",
} as const;

const lines = {
  line: "bg-line",
  "line-strong": "bg-line-strong",
  bone: "bg-bone",
  accent: "bg-accent",
} as const;

export type ChamferFill = keyof typeof fills;
export type ChamferLine = keyof typeof lines;

export type ChamferSurfaceProps = {
  size?: ChamferSize;
  /** Which corners to cut. Default: top-left and bottom-right. */
  corners?: readonly Corner[];
  fill?: ChamferFill;
  /** Adds a 1px outline. The fill must then be opaque (see below). */
  line?: ChamferLine;
  /** Brightens the outline on hover and keyboard focus of a parent `group`. */
  interactive?: boolean;
  className?: string;
};

function cutsFor(corners: readonly Corner[], cut: string) {
  return Object.fromEntries(corners.map((corner) => [corner, cut]));
}

/**
 * Tier 1 frame: a chamfered background layer, drawn with CSS clip-path
 * alone. No measuring and no JavaScript, so it works on the server.
 *
 * Only this layer is clipped, never the content or the focusable element.
 * Focus rings and target-lock brackets drawn outside the shape stay visible.
 *
 * The outline is two layers: the line color clipped to the shape, then the
 * fill clipped to the same shape 1px smaller. That is why an outlined
 * surface needs an opaque fill (void on the page, panel inside a panel).
 * For a transparent outline, use the SVG Frame.
 */
export function ChamferSurface({
  size = "md",
  corners = ["tl", "br"],
  fill = "panel",
  line,
  interactive = false,
  className,
}: ChamferSurfaceProps) {
  const cut = chamferSizes[size];
  const outer = chamferClipPath(cutsFor(corners, cut));

  if (!line) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0",
          fills[fill],
          className,
        )}
        style={{ clipPath: outer }}
      />
    );
  }

  const inner = chamferClipPath(cutsFor(corners, insetCut(cut, 1)));
  return (
    <span
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0", className)}
    >
      <span
        className={cn(
          "absolute inset-0 motion-safe:transition-colors motion-safe:duration-(--duration-control) motion-safe:ease-out-strong",
          lines[line],
          interactive && "group-hover:bg-bone group-focus-visible:bg-bone",
        )}
        style={{ clipPath: outer }}
      />
      <span
        className={cn("absolute inset-px", fills[fill])}
        style={{ clipPath: inner }}
      />
    </span>
  );
}
