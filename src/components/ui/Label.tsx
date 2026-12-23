import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const tones = {
  muted: "text-steel",
  bone: "text-bone",
  accent: "text-accent-bright",
} as const;

type LabelProps = {
  /** What stands inside the brackets, e.g. ["Branding", "Gaming"]. A part
   *  can be an element, such as a <DecodeText> (one label per page, D20). */
  parts: readonly ReactNode[];
  tone?: keyof typeof tones;
  as?: "span" | "p" | "div";
  className?: string;
};

/**
 * Bracket label: renders `[ BRANDING // GAMING ]`.
 *
 * The brackets and slashes are decoration, hidden from screen readers. A
 * visually hidden comma separates the parts, so a screen reader says
 * "Branding, Gaming" instead of "left bracket branding slash slash gaming".
 *
 * Labels carry real metadata (category, file ID, year). Never use one to
 * repeat the heading below it.
 */
export function Label({
  parts,
  tone = "muted",
  as: Tag = "span",
  className,
}: LabelProps) {
  return (
    <Tag
      className={cn(
        "inline-block type-label text-balance",
        tones[tone],
        className,
      )}
    >
      {/* It breaks between two parts; inside one only when that part alone
          is too long for a line. The slashes stay with the part before them
          and the brackets with theirs, so a line that goes on ends with
          "//" and none ever starts with one. */}
      {parts.map((part, index) => (
        <span key={index} className="inline-block">
          {index === 0 && (
            <span aria-hidden="true" className="mr-[0.6em]">
              [
            </span>
          )}
          {part}
          {index === parts.length - 1 ? (
            <span aria-hidden="true" className="ml-[0.6em]">
              ]
            </span>
          ) : (
            <>
              <span aria-hidden="true" className="mx-[0.6em]">
                {"//"}
              </span>
              <span className="sr-only">, </span>
            </>
          )}
        </span>
      ))}
    </Tag>
  );
}
