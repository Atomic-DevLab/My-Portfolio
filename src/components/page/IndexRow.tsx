import Link from "next/link";
import { Arrow } from "@/components/frames/Marks";
import { MorphTitle } from "@/components/ui/MorphTitle";
import { titleLines } from "@/lib/type-fit";

/**
 * One line of an index (D38): a list of things set in type alone, on the
 * page's two upright lines (poster.css, `.index-row`). The number stands on
 * the margin, the title one step in, then a sentence about it and where it
 * leads. No box: the hairline above it is the only frame.
 *
 * The whole row is the link. Under the pointer its line lights up, the
 * title gains weight (MorphTitle), and in the space behind it the screens
 * of the page it leads to light up too (src/components/space).
 */
export function IndexRow({
  href,
  number,
  title,
  as,
  children,
  more,
}: {
  href: string;
  /** Real data: the item's own number, or its file ID. */
  number: string;
  title: string;
  as?: "h2" | "h3" | "span";
  children: string;
  /** Where the link leads, in plain words, e.g. "See Project Talos". */
  more: string;
}) {
  return (
    <Link
      href={href}
      className="index-row group focus-visible:outline-offset-4"
    >
      <span aria-hidden="true" className="index-row-number type-label">
        {number}
      </span>
      <MorphTitle
        as={as}
        lines={titleLines(title)}
        className="index-row-title"
      />
      <span className="index-row-text">
        <span className="block type-body text-ash">{children}</span>
        <span className="index-row-more type-control">{more}</span>
      </span>
      <Arrow className="index-row-arrow" />
    </Link>
  );
}
