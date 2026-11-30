import type { ReactNode } from "react";
import { ChamferSurface } from "@/components/frames/ChamferSurface";
import { cn } from "@/lib/cn";

const tones = {
  default: { text: "text-steel", dot: "bg-steel" },
  accent: {
    text: "text-accent-bright",
    dot: "bg-accent shadow-[0_0_8px_var(--accent)]",
  },
  hazard: { text: "text-hazard", dot: "bg-hazard" },
} as const;

type TagProps = {
  tone?: keyof typeof tones;
  /** Shows a status light before the text. */
  status?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * A small chamfered chip for metadata and statuses, like the SurveilTrack
 * ACTIVE / INACTIVE chips. The status light is decoration: the word carries
 * the meaning, so color is never the only signal.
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
        "relative isolate inline-flex items-center gap-2 px-2.5 py-1 type-label",
        tones[tone].text,
        className,
      )}
    >
      <ChamferSurface size="xs" fill="panel-raised" className="-z-10" />
      {status && (
        <span
          aria-hidden="true"
          className={cn("size-1.5 shrink-0", tones[tone].dot)}
        />
      )}
      {children}
    </span>
  );
}
