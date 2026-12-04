import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const tones = {
  default: "border-line text-steel",
  accent: "border-accent text-accent-bright",
  hazard: "border-hazard text-hazard",
} as const;

type TagProps = {
  tone?: keyof typeof tones;
  /**
   * A small square before the text, for one real status such as
   * "Available for work". The word carries the meaning, never the color.
   */
  status?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * A small metadata chip with a crisp hairline border. Hazard is only for
 * real warnings.
 */
export function Tag({
  tone = "default",
  status = false,
  className,
  children,
}: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 border px-2 py-0.5 type-label",
        tones[tone],
        className,
      )}
    >
      {status && (
        <span aria-hidden="true" className="size-1.5 shrink-0 bg-current" />
      )}
      {children}
    </span>
  );
}
