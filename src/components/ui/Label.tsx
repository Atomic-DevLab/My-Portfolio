import { Fragment } from "react";
import { DecodeText } from "@/components/motion/DecodeText";
import { cn } from "@/lib/cn";

const tones = {
  muted: "text-steel",
  bone: "text-bone",
  accent: "text-accent-bright",
} as const;

type LabelProps = {
  /** The words inside the brackets, e.g. ["Branding", "Gaming"]. */
  parts: readonly string[];
  tone?: keyof typeof tones;
  as?: "span" | "p" | "div";
  /** Decode the first part from random glyphs (one label per page, D20). */
  decode?: boolean;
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
  decode = false,
  className,
}: LabelProps) {
  return (
    <Tag
      className={cn(
        "inline-flex flex-wrap items-baseline gap-x-[0.6em] type-label",
        tones[tone],
        className,
      )}
    >
      <span aria-hidden="true">[</span>
      {parts.map((part, index) => (
        <Fragment key={`${index}-${part}`}>
          {index > 0 && (
            <>
              <span aria-hidden="true">{"//"}</span>
              <span className="sr-only">, </span>
            </>
          )}
          <span>
            {decode && index === 0 ? <DecodeText text={part} /> : part}
          </span>
        </Fragment>
      ))}
      <span aria-hidden="true">]</span>
    </Tag>
  );
}
