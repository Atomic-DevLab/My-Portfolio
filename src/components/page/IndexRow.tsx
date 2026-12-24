import Link from "next/link";
import { Arrow } from "@/components/frames/Marks";
import { ListTitle } from "@/components/ui/ListTitle";
import { fitTitle } from "@/lib/type-fit";

/**
 * One line of an index (D39): a list of things set in type alone, on the
 * page's two upright lines (poster.css, `.index-row`). The number stands on
 * the margin, the title one step in, then a sentence about it and where it
 * leads. No box: the hairline above it is the only frame.
 *
 * The whole row is the link. Under the pointer its line lights up, its
 * arrow moves on, and in the space behind it the screens of the page it
 * leads to light up too (src/components/space). The title stays as it is.
 */
export function IndexRow({
  href,
  number,
  title,
  as,
  children,
  more,
  stacked = true,
}: {
  href: string;
  /** Real data: the item's own number, its file ID, or where it is. */
  number: string;
  title: string;
  as?: "h2" | "h3" | "span";
  children?: string;
  /** Where the link leads, in plain words, e.g. "See Project Talos", unless
   *  the title says it. */
  more?: string;
  /** One word on each line; otherwise the title stands in one line. */
  stacked?: boolean;
}) {
  return (
    <Link
      href={href}
      className="index-row group focus-visible:outline-offset-4"
    >
      <span aria-hidden="true" className="index-row-number type-label">
        {number}
      </span>
      <ListTitle
        as={as}
        stacked={stacked}
        title={fitTitle(title)}
        className="index-row-title"
      />
      <span className="index-row-text">
        {children && (
          <span className="block type-body text-ash">{children}</span>
        )}
        {more && <span className="index-row-more type-control">{more}</span>}
      </span>
      <Arrow className="index-row-arrow" />
    </Link>
  );
}
