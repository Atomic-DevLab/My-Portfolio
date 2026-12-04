import { cn } from "@/lib/cn";
import { chamferClipPath, type Corner } from "./geometry";
import { chamfer, type ChamferSize } from "./tokens";

const fills = {
  void: "bg-void",
  panel: "bg-panel",
  "panel-raised": "bg-panel-raised",
  bone: "bg-bone",
  accent: "bg-accent",
  "accent-deep": "bg-accent-deep",
} as const;

export type ChamferFill = keyof typeof fills;

export type ChamferSurfaceProps = {
  size?: ChamferSize;
  /** Which corners to cut. Default: top-left and bottom-right. */
  corners?: readonly Corner[];
  fill?: ChamferFill;
  className?: string;
};

/**
 * Tier 1 frame: a filled, chamfered background layer drawn with CSS
 * clip-path alone. No measuring and no JavaScript, so it works on the
 * server. Only this layer is clipped, never the content or the focusable
 * element, so focus rings and brackets outside the shape stay visible.
 *
 * Fill only (D21). Hairline outlines are CSS borders when straight, or the
 * SVG Frame when they have cuts: a 1px outline built from clip-path layers
 * rendered soft and uneven at 125% display scaling.
 */
export function ChamferSurface({
  size = "md",
  corners = ["tl", "br"],
  fill = "panel",
  className,
}: ChamferSurfaceProps) {
  const cut = `${chamfer[size]}px`;
  const clipPath = chamferClipPath(
    Object.fromEntries(corners.map((corner) => [corner, cut])),
  );
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0",
        fills[fill],
        className,
      )}
      style={{ clipPath }}
    />
  );
}
