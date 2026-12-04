"use client";

import { cn } from "@/lib/cn";
import { setMotionSetting, useMotionSetting } from "@/lib/motion-preference";

/**
 * A toggle button: the label stays the same and aria-pressed carries the
 * state, so screen readers announce "Reduce motion, toggle button,
 * pressed". It works alongside the operating system's own setting.
 */
export function MotionToggle({ className }: { className?: string }) {
  const reduced = useMotionSetting() === "reduced";

  return (
    <button
      type="button"
      aria-pressed={reduced}
      onClick={() => setMotionSetting(reduced ? "full" : "reduced")}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 type-control text-steel hover:text-bone motion-safe:transition-colors motion-safe:duration-(--duration-control) motion-safe:ease-out-strong",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-2 border border-current", reduced && "bg-current")}
      />
      Reduce motion
    </button>
  );
}
