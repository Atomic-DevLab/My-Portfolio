import { cn } from "@/lib/cn";

type CornerBracketsProps = {
  /** Length of each bracket arm, in px. */
  size?: number;
  /** Distance outside the box, in px. Negative values sit inside it. */
  offset?: number;
  thickness?: 1 | 2;
  className?: string;
};

// Full class names, written out so Tailwind's scanner finds them.
const sides = {
  1: { t: "border-t", r: "border-r", b: "border-b", l: "border-l" },
  2: { t: "border-t-2", r: "border-r-2", b: "border-b-2", l: "border-l-2" },
} as const;

const corners = [
  { position: { top: 0, left: 0 }, edges: ["t", "l"] },
  { position: { top: 0, right: 0 }, edges: ["t", "r"] },
  { position: { bottom: 0, right: 0 }, edges: ["b", "r"] },
  { position: { bottom: 0, left: 0 }, edges: ["b", "l"] },
] as const;

/**
 * Four L-shaped brackets around a box: the reticle from the OPRD and
 * SurveilTrack references, and the target-lock focus indicator.
 *
 * Pure CSS borders in currentColor, so set the color with a text class.
 * Borders also stay visible in Windows high-contrast mode.
 */
export function CornerBrackets({
  size = 10,
  offset = 0,
  thickness = 1,
  className,
}: CornerBracketsProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("pointer-events-none absolute", className)}
      style={{ inset: -offset }}
    >
      {corners.map(({ position, edges }) => (
        <span
          key={edges.join("")}
          className={cn(
            "absolute border-current",
            ...edges.map((edge) => sides[thickness][edge]),
          )}
          style={{ ...position, width: size, height: size }}
        />
      ))}
    </span>
  );
}
