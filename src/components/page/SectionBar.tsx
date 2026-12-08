import { Hatch } from "@/components/frames/Marks";
import { Diagonal } from "@/components/frames/Outline";
import { cn } from "@/lib/cn";

/**
 * A section's heading (D26), after the КИБЕРСИСТЕМ section header: a
 * `//////////` stripe, the number and title, then a hairline that steps up
 * 45 degrees and ends in a red node. Only the title is read aloud; the
 * stripe, number and line are decoration. In the page boot (D29) the line
 * draws out and the node flickers on (boot.css).
 */
export function SectionBar({
  index,
  title,
  id,
  as: Heading = "h2",
  className,
}: {
  /** "01", "02"…: the section's place on the page. */
  index?: string;
  title: string;
  id?: string;
  as?: "h2" | "h3";
  className?: string;
}) {
  return (
    <div className={cn("flex items-end gap-3 sm:gap-4", className)}>
      <Hatch className="pb-[0.2em] text-steel" />
      <Heading id={id} className="type-heading text-bone">
        {index && (
          <span aria-hidden="true" className="mr-3 hidden text-steel sm:inline">
            {index}
          </span>
        )}
        {title}
      </Heading>
      <span
        aria-hidden="true"
        data-boot-line
        className="relative mb-[0.55em] h-3 min-w-6 flex-1 text-line-strong sm:min-w-12"
      >
        <span className="absolute bottom-0 left-0 w-8 border-b border-current" />
        <Diagonal className="bottom-0 left-8 size-3" />
        <span className="absolute top-0 right-2 left-11 border-t border-current" />
        <span
          data-boot-node
          className="absolute -top-[2px] right-0 size-[5px] bg-accent"
        />
      </span>
    </div>
  );
}
