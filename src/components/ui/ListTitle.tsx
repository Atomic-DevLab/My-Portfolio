import { Fragment, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import type { FittedTitle } from "@/lib/type-fit";

/**
 * The title of one thing in a list (IndexRow, the archive): as heavy as a
 * page's title, in a smaller size that the list itself sets, and in one
 * weight for good. What says that a title is pointed at, or the current
 * one, is the lines around it, never its letters (globals.css, Type roles).
 *
 * `title` comes from `fitTitle` ("plain"), worked out on the server: its
 * width lets CSS keep it inside the room it has (poster.css, `.fitted`). On
 * a narrow screen its words stand one under the other; `stacked` keeps them
 * so on a wide one.
 */
export function ListTitle({
  title,
  stacked = false,
  as: Tag = "span",
  className,
}: {
  title: FittedTitle;
  stacked?: boolean;
  as?: "h2" | "h3" | "span";
  className?: string;
}) {
  return (
    <Tag
      className={cn("fitted type-title", className)}
      data-stacked={stacked ? "" : undefined}
      style={
        {
          "--fit-wide": title.wide.toFixed(3),
          "--fit-narrow": title.narrow.toFixed(3),
        } as CSSProperties
      }
    >
      {title.lines.map(({ text, start }, index) => (
        <Fragment key={text}>
          {index > 0 && " "}
          <span
            className="fitted-line"
            style={{ "--start": start } as CSSProperties}
          >
            {text}
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
