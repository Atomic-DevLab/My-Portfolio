import { useId } from "react";
import { cn } from "@/lib/cn";

type StatBarProps = {
  label: string;
  value: number;
  max: number;
  /** What the value means in words, shown and read aloud: "3 of 7 files". */
  valueText: string;
  tone?: "bone" | "accent";
  className?: string;
};

/**
 * The hatched stat bar from the OPRD poster. Guardrail (docs/PLAN.md
 * section 9): use it for honest facts with a real maximum, never for
 * made-up skill percentages.
 *
 * The fill is revealed with clip-path rather than scaled, so the hatching
 * keeps its 45-degree angle at any value. Phase 6 animates that clip-path.
 */
export function StatBar({
  label,
  value,
  max,
  valueText,
  tone = "bone",
  className,
}: StatBarProps) {
  const id = useId();
  const percent = max > 0 ? Math.min(Math.max(value / max, 0), 1) * 100 : 0;

  return (
    <div className={cn("grid gap-2", className)}>
      <div className="flex items-baseline justify-between gap-4 type-micro">
        <span id={id} className="text-bone">
          {label}
        </span>
        <span className="text-steel">{valueText}</span>
      </div>
      <div
        role="meter"
        aria-labelledby={id}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText}
        className="h-3.5 border border-line-strong p-0.5"
      >
        <div
          className={cn(
            "h-full bg-[repeating-linear-gradient(-45deg,currentColor_0_2px,transparent_2px_6px)]",
            tone === "accent" ? "text-accent" : "text-bone",
          )}
          style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
        />
      </div>
    </div>
  );
}
