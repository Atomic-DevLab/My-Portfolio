import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { chamferClipPath } from "./geometry";

type TitleBarProps = {
  as?: "h1" | "h2" | "h3";
  children: ReactNode;
  className?: string;
};

/*
  The slant is a chamfer exactly one line tall (1lh plus the vertical
  padding). On one line the cuts meet top and bottom, giving the
  parallelogram from Subject 25. When the title wraps, the bar becomes a box
  with two 45-degree corners instead of a huge triangle, and the horizontal
  padding, equal to the cut, keeps every letter clear of the slant.
*/
const slant = "calc(1lh + 0.75rem)";
const barShape = chamferClipPath({ tl: slant, br: slant });

function Stripes({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("shrink-0 gap-1", className)}>
      <span className="h-4 w-1.5 -skew-x-45 bg-bone" />
      <span className="h-4 w-1.5 -skew-x-45 bg-bone" />
      <span className="h-4 w-1.5 -skew-x-45 bg-bone" />
    </span>
  );
}

/**
 * The slanted title bar from Subject 25 and the Project Talos banner:
 * a hairline, `//` stripes, the title on a bone bar with 45-degree ends,
 * more stripes, then the hairline running on.
 *
 * The decoration responds to the space the bar has (container queries),
 * not to the window, so it adapts wherever it is placed.
 */
export function TitleBar({
  as: Heading = "h2",
  children,
  className,
}: TitleBarProps) {
  return (
    <div className={cn("@container", className)}>
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="hidden h-px w-8 shrink-0 bg-bone @md:block"
        />
        <Stripes className="flex" />
        <Heading className="relative isolate min-w-0 px-[calc(1lh+0.75rem)] py-1.5 type-subheading text-void">
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-bone"
            style={{ clipPath: barShape }}
          />
          {children}
        </Heading>
        <Stripes className="hidden @sm:flex" />
        <span aria-hidden="true" className="h-px min-w-4 flex-1 bg-bone" />
      </div>
    </div>
  );
}
