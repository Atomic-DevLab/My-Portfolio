import Link from "next/link";
import { cn } from "@/lib/cn";
import { PosterTitle } from "./PosterTitle";

export type CtaProps = {
  href: string;
  label: string;
  /** A short line above the link, in the operator's voice. */
  prompt?: string;
};

/**
 * How a page ends (D26, D39): past the last panel the room opens up again,
 * and the next step stands in front of the lit wall of screens as one more
 * title across the page (poster.css, `.ending`). All of it is the link, and
 * the hairline it stands on is its arrow.
 */
export function CtaDivider({
  href,
  label,
  prompt,
  className,
}: CtaProps & { className?: string }) {
  return (
    <div data-cta className={cn("ending", className)}>
      <div data-space-text="ending" className="ending-words">
        {prompt && <p className="type-lead text-bone">{prompt}</p>}
        <Link
          href={href}
          className="ending-link group focus-visible:outline-offset-8"
        >
          <PosterTitle as="span" text={label} boot={false} />
          <span aria-hidden="true" className="ending-arrow">
            <svg
              viewBox="0 0 24 24"
              focusable="false"
              className="ending-arrow-head"
            >
              <path d="M12 0l12 12-12 12" />
            </svg>
          </span>
        </Link>
      </div>
    </div>
  );
}
