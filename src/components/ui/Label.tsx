import { Fragment } from "react";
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
  className?: string;
};

/**
 * Bracket label: renders `[ BRANDING // GAMING ]`.
 *
 * The brackets and slashes are decoration, hidden from screen readers. A
 * visually hidden comma separates the parts, so a screen reader says
 * "Branding, Gaming" instead of "left bracket branding slash slash gaming".
 *
 * Labels carry real metadata (category, file ID, status). Never use one to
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
          <span>{part}</span>
        </Fragment>
      ))}
      <span aria-hidden="true">]</span>
    </Tag>
  );
}
