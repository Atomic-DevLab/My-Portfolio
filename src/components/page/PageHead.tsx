import { DecodeText } from "@/components/motion/DecodeText";
import { Label } from "@/components/ui/Label";
import { bootAt } from "@/lib/choreography";
import { PosterTitle, TitleRule } from "./PosterTitle";

export type PageHeadProps = {
  /** Bracket label parts: real metadata, e.g. ["Archive", "03 files"]. */
  label: readonly string[];
  /** Decode the label's first part (one label per page, D23). */
  decode?: boolean;
  /** The page's h1, in plain English. */
  title: string;
  /** The page or file number, e.g. "007". */
  number: string;
  lead?: string;
};

/**
 * Every inner page's opening (D39), composed like a film's title
 * (poster.css). The upper part of the screen belongs to the page's own set
 * of screens in the space (data-space-slot, src/components/space). Across
 * it, from margin to margin, runs the title in one line, on a hairline, and
 * the credits hang in columns under that: what the page is, what it says,
 * and its number. Behind the small text the space goes dark
 * (data-space-text).
 *
 * The title comes first in the HTML: it is what the page is. In the page
 * birth (D33, boot.css) the block's brackets find it, its line draws, the
 * letters lock in on it, and the credits come up.
 */
export function PageHead({
  label,
  decode = false,
  title,
  number,
  lead,
}: PageHeadProps) {
  const [first = "", ...rest] = label;

  return (
    <div className="page-head">
      <div aria-hidden="true" data-space-slot className="page-head-slot" />
      <div data-form-plane="top" className="page-head-words">
        <PosterTitle text={title} />
        <TitleRule />
        <div data-space-text="words" className="page-head-credits">
          <div data-boot-flick style={bootAt(1)}>
            <Label
              parts={
                decode ? [<DecodeText key="id" text={first} />, ...rest] : label
              }
            />
          </div>
          {lead && (
            <p data-boot-scan style={bootAt(2)} className="type-lead text-bone">
              {lead}
            </p>
          )}
          <span
            aria-hidden="true"
            data-boot-flick
            className="page-head-number type-readout text-steel"
          >
            {number}
          </span>
        </div>
      </div>
    </div>
  );
}
