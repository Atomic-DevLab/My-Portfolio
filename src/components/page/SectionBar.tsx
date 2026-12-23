import { Hatch } from "@/components/frames/Marks";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/cn";

/** Its bar comes out of the depth in its own place (space.css, `hang`):
 *  rising, it would slide over the first line of what stands below it. */
const inPlace = "[--rise:0rem]";

/**
 * A section's heading (D26, D38), on the page's two upright lines
 * (poster.css): the number in light figures on the margin, a `//////`
 * stripe that runs from it to the second line, and there the big title.
 * At the far end stands a bracket tag with the section's real count, in the
 * owner's keyword grammar (`03//FILES`). Only the title is read aloud; the
 * rest is decoration.
 *
 * It is born with the page (D33, boot.css): the stripe draws out, the
 * title pulls into focus, the tag powers on. Below the fold
 * it waits and is born as it scrolls into view (Reveal).
 */
export function SectionBar({
  index,
  title,
  tag,
  id,
  as: Heading = "h2",
  compact = false,
  className,
}: {
  /** "01", "02"…: the section's place on the page. */
  index?: string;
  title: string;
  /** System-voice tag with real data, e.g. "03//FILES" (src/content/keywords.ts grammar). */
  tag?: string;
  id?: string;
  as?: "h2" | "h3";
  /** In a narrow column: a smaller title beside its number, and no tag. */
  compact?: boolean;
  className?: string;
}) {
  if (compact)
    return (
      <Reveal className={cn(inPlace, className)}>
        {/* The title takes the room it needs, the stripe what is left. */}
        <div className="grid grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-4">
          <span aria-hidden="true" className="type-label text-steel">
            {index}
          </span>
          <Heading id={id} className="type-heading text-bone">
            {title}
          </Heading>
          <Hatch className="text-steel" />
        </div>
      </Reveal>
    );
  return (
    <Reveal className={cn(inPlace, className)}>
      <div className="section-bar">
        <span
          aria-hidden="true"
          className="section-bar-rail flex items-center gap-4"
        >
          <span className="type-readout text-steel">{index}</span>
          <Hatch className="text-steel" />
        </span>
        <Heading id={id} className="type-section text-bone">
          {title}
        </Heading>
        {tag && (
          <span
            aria-hidden="true"
            className="hidden shrink-0 type-micro whitespace-nowrap text-ash lg:block"
          >
            [ {tag} ]
          </span>
        )}
      </div>
    </Reveal>
  );
}
