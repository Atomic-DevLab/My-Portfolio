import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { lineWidth, titleFit, titleLines } from "@/lib/type-fit";

/**
 * A title set like a poster (D38): one short line under the other, each
 * further in than the last, as big as the widest one allows
 * (src/lib/type-fit.ts, `type-giant`). It needs a size container around
 * it (`@container` or `container-type: inline-size`).
 *
 * `step` is how far each line moves in; `end` sends the last line to the
 * far edge instead. Every line locks in on its own as the page is born
 * (SliceText's rules in boot.css), one after the other. The lines are
 * blocks with a real space between them, so the title is still read, and
 * copied, as one sentence. A Server Component: no JavaScript.
 */
export function PosterTitle({
  text,
  as: Tag = "h1",
  align = "step",
  boot = true,
  id,
  className,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  align?: "step" | "end";
  /** Lock in with the page's first screen. */
  boot?: boolean;
  id?: string;
  className?: string;
}) {
  const lines = titleLines(text);
  const fit = titleFit(lines);
  return (
    <Tag
      id={id}
      style={{ "--fit": fit.toFixed(3) } as CSSProperties}
      className={cn("poster type-giant block", className)}
      data-align={align}
    >
      {lines.map((line, index) => (
        <span
          key={line}
          data-boot-slice={boot ? "" : undefined}
          data-text={line}
          className="poster-line"
          style={
            {
              "--line": index,
              "--wide": lineWidth(line).toFixed(3),
            } as CSSProperties
          }
        >
          <span data-slice-body="" className="block">
            {line}
          </span>
          {index < lines.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
