import { Label } from "@/components/ui/Label";
import { bootAt } from "@/lib/choreography";
import { PosterTitle } from "./PosterTitle";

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
 * Every inner page's opening (D38), composed like a poster (poster.css):
 * the page's number and label at the top, its title as big as the page is
 * wide, and the lead one step in under it. Behind them, out to the
 * screen's edge, hangs the page's own set of screens in the space
 * (data-space-slot, src/components/space). The title is big enough to
 * stand in front of it; behind the small text the space goes dark
 * (data-space-text).
 *
 * The title comes first in the HTML: it is what the page is. In the page
 * birth (D33, boot.css) the block's brackets find it, the lines lock in
 * one after the other, and the lead comes up.
 */
export function PageHead({
  label,
  decode = false,
  title,
  number,
  lead,
}: PageHeadProps) {
  return (
    <div className="page-head">
      <div aria-hidden="true" data-space-slot className="page-head-slot" />
      <div data-form-plane="top" className="page-head-words">
        <PosterTitle text={title} className="row-start-2" />
        <div data-space-text="data" className="page-head-top row-start-1">
          <span
            aria-hidden="true"
            data-boot-flick
            className="type-readout text-steel"
          >
            {number}
          </span>
          <div data-boot-flick style={bootAt(1)}>
            <Label
              parts={label}
              decode={decode}
              className="justify-end lg:justify-start"
            />
          </div>
        </div>
        {lead && (
          <p
            data-boot-scan
            data-space-text="words"
            style={bootAt(2)}
            className="page-head-lead type-lead text-bone"
          >
            {lead}
          </p>
        )}
      </div>
    </div>
  );
}
