import { DecodeText } from "@/components/motion/DecodeText";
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
  lead?: string;
};

/**
 * The words that open an inner page (D39, D42): its label, its title in big
 * thin letters, one word on each line, and what the page is about. They
 * stand on the left half of the page's stage (Stage.tsx).
 *
 * In the page birth (D33, boot.css) the label powers on, the letters lock
 * in, and the lead comes up.
 */
export function PageHead({
  label,
  decode = false,
  title,
  lead,
}: PageHeadProps) {
  const [first = "", ...rest] = label;
  return (
    <div className="stage-head">
      <div data-boot-flick style={bootAt(1)}>
        <Label
          parts={
            decode ? [<DecodeText key="id" text={first} />, ...rest] : label
          }
        />
      </div>
      <PosterTitle stacked text={title} />
      {lead && (
        <p data-boot-scan style={bootAt(2)} className="type-lead text-ash">
          {lead}
        </p>
      )}
    </div>
  );
}
