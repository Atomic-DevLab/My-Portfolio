import Link from "next/link";
import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { lineWidth, titleFit, titleLines } from "@/lib/type-fit";
import { PosterTitle } from "./PosterTitle";

export type CtaProps = {
  href: string;
  label: string;
  /** A short line above the link, in the operator's voice. */
  prompt?: string;
};

/**
 * How a page ends (D26, D38): past the last panel the room opens up again,
 * and the next step stands in front of the lit wall of screens as one more
 * giant title (poster.css, `.ending`). All of it is the link. The arrow
 * fills what the first line leaves free, up to the page's edge.
 */
export function CtaDivider({
  href,
  label,
  prompt,
  className,
}: CtaProps & { className?: string }) {
  const lines = titleLines(label);
  return (
    <div data-cta className={cn("ending", className)}>
      <div data-space-text="ending" className="ending-words">
        {prompt && <p className="type-lead text-bone">{prompt}</p>}
        <Link
          href={href}
          className="ending-link group focus-visible:outline-offset-8"
          style={
            {
              "--fit": titleFit(lines).toFixed(3),
              "--first": lineWidth(lines[0]).toFixed(3),
            } as CSSProperties
          }
        >
          <PosterTitle as="span" text={label} align="end" boot={false} />
          <span aria-hidden="true" className="ending-arrow">
            <span className="ending-arrow-bar" />
            <svg
              viewBox="0 0 74 100"
              focusable="false"
              className="ending-arrow-head"
            >
              <path d="M0 0h32l42 42v16l-42 42H0l50-50z" />
            </svg>
          </span>
        </Link>
      </div>
    </div>
  );
}
