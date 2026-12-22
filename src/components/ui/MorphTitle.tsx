import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { titleFit } from "@/lib/type-fit";

/**
 * A big title in the light cut that grows into the heavy one while its
 * link is pointed at or focused, or while it is the current one of a list
 * (`data-on` on a parent). The two cuts lie on top of each other and cross
 * over; both stretch on the way, so it reads as one set of letters gaining
 * weight (poster.css, `.morph`). The link around it needs the class
 * `group`.
 *
 * The heavy copy is a pseudo-element without a text alternative: the title
 * is read, and copied, once. `--fit` is how wide it gets, in ems, so that
 * CSS can keep it inside a narrow screen.
 */
export function MorphTitle({
  lines,
  as: Tag = "span",
  id,
  className,
}: {
  lines: readonly string[];
  as?: "h2" | "h3" | "span";
  id?: string;
  className?: string;
}) {
  return (
    <Tag
      id={id}
      className={cn("morph", className)}
      style={{ "--fit": titleFit(lines).toFixed(3) } as CSSProperties}
    >
      {lines.map((line, index) => (
        <span key={line} data-text={line} className="morph-line">
          <span className="morph-light">{line}</span>
          {index < lines.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
