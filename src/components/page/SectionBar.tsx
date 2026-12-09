import { Chevrons, Hatch } from "@/components/frames/Marks";
import { Reveal } from "@/components/motion/Reveal";

/**
 * A section's heading (D26, reworked in D32): a `//////////` stripe, the
 * number and title, and at the far end a bracket tag with the section's
 * real count, in the owner's keyword grammar (`03//FILES`), and chevrons,
 * after the tracks in the "Three FUIs" reference. The owner removed the
 * plain hairline with its red node, then the dotted leader that replaced
 * it (2026-12-08): open space between is the design. Only the title is
 * read aloud; the stripe, number, tag and chevrons are decoration.
 *
 * It is born with the page (D33, boot.css): the stripe draws out, the
 * title pulls into focus, the tag and chevrons power on. Below the fold
 * it waits and is born as it scrolls into view (Reveal).
 */
export function SectionBar({
  index,
  title,
  tag,
  id,
  as: Heading = "h2",
  className,
}: {
  /** "01", "02"…: the section's place on the page. */
  index?: string;
  title: string;
  /** System-voice tag with real data, e.g. "03//FILES" (src/content/keywords.ts grammar). */
  tag?: string;
  id?: string;
  as?: "h2" | "h3";
  className?: string;
}) {
  return (
    <Reveal className={className}>
      <div className="section-bar flex items-end gap-3 sm:gap-4">
        <Hatch className="pb-[0.2em] text-steel" />
        <Heading id={id} className="type-heading text-bone">
          {index && (
            <span
              aria-hidden="true"
              className="mr-3 hidden text-steel sm:inline"
            >
              {index}
            </span>
          )}
          {title}
        </Heading>
        <span aria-hidden="true" className="min-w-6 flex-1" />
        {tag && (
          <span
            aria-hidden="true"
            className="hidden shrink-0 pb-[0.25em] type-micro whitespace-nowrap text-steel md:inline"
          >
            [ {tag} ]
          </span>
        )}
        <Chevrons className="mb-[0.45em] h-2.5 w-4 text-line-strong" />
      </div>
    </Reveal>
  );
}
