import { Fragment, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { fitTitle } from "@/lib/type-fit";

/**
 * A title set like a film's (D39): in one line across the page, as big as
 * that allows (src/lib/type-fit.ts, `type-giant`). A narrow screen gets it
 * in lines, one word under the other. It needs a size container around it
 * (`@container` or `container-type: inline-size`).
 *
 * Every line locks in on its own as the page is born (SliceText's rules in
 * boot.css), one after the other. There is a real space between them, so
 * the title is still read, and copied, as one sentence. A Server Component:
 * no JavaScript.
 */
export function PosterTitle({
  text,
  as: Tag = "h1",
  boot = true,
  id,
  className,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  /** Lock in with the page's first screen. */
  boot?: boolean;
  id?: string;
  className?: string;
}) {
  const { lines, wide, narrow } = fitTitle(text, "built");
  return (
    <Tag
      id={id}
      style={
        {
          "--fit-wide": wide.toFixed(3),
          "--fit-narrow": narrow.toFixed(3),
        } as CSSProperties
      }
      className={cn("fitted poster type-giant", className)}
    >
      {lines.map((line, index) => (
        <Fragment key={line.text}>
          {index > 0 && " "}
          <span
            data-boot-slice={boot ? "" : undefined}
            data-text={line.text}
            className="fitted-line"
            style={{ "--line": index, "--start": line.start } as CSSProperties}
          >
            <span data-slice-body="" className="block">
              {line.text}
            </span>
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}

/**
 * The hairline a title stands on (poster.css), with its short red start.
 * As the page is born it draws out first, and the title locks in on it.
 */
export function TitleRule({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("title-rule", className)} />;
}
