import Link from "next/link";
import { Outline } from "@/components/frames/Outline";

/**
 * The header's contact link (2026-12-06), replacing the red "Get in touch"
 * button. It mirrors the wordmark on the left: two short lines of text
 * next to a small chip, so the plate reads as one balanced ID strip and
 * not as a site with a sales button in the corner.
 *
 * It carries no red fill: the header is on every screen, so a red button
 * here would always sit beside the page's own red action (the owner's
 * rule: at most one red button per screen). Hover turns the chip's
 * outline red and nudges the arrow, both small signals.
 */
export function CommsLink() {
  return (
    <Link
      href="/contact"
      className="group flex shrink-0 items-center gap-3 no-underline"
    >
      <span className="text-right leading-tight">
        <span className="block type-control text-bone">Get in touch</span>
        <span aria-hidden="true" className="block type-micro text-steel">
          [ Comms ]
        </span>
      </span>
      <Outline
        as="span"
        cuts={{ tl: 6, br: 6 }}
        tone="inherit"
        className="grid size-9 place-items-center text-line-strong group-hover:text-accent motion-safe:transition-colors motion-safe:duration-(--duration-control) motion-safe:ease-out-strong"
      >
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 16 16"
          className="size-3.5 fill-none stroke-bone stroke-[1.25] group-hover:translate-x-0.5 motion-safe:transition-transform motion-safe:duration-(--duration-control) motion-safe:ease-out-strong"
        >
          <path d="M2 8h11M9 4l4 4-4 4" />
        </svg>
      </Outline>
    </Link>
  );
}
