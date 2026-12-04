import Link from "next/link";
import { Chevrons, CornerCrosses } from "@/components/frames/Marks";
import type { Capability } from "@/content/capabilities";
import { Icon } from "./icons";

/**
 * One capability as a T-012 icon tile: a framed icon, a number tag, a title
 * and a line of text, with crosshair marks on the corners (and the
 * КИБЕРСИСТЕМ service-card grid). The whole tile links to the file that
 * shows the capability.
 */
export function IconTile({
  capability,
  as: Heading = "h3",
}: {
  capability: Capability;
  as?: "h2" | "h3";
}) {
  return (
    <Link
      href={`/work/${capability.file}`}
      className="group relative flex h-full flex-col border border-line bg-panel/60 p-panel no-underline hover:border-line-strong focus-visible:outline-offset-4 motion-safe:transition-colors motion-safe:duration-(--duration-control)"
    >
      <CornerCrosses className="text-steel" />
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-14 place-items-center border border-line-strong text-bone group-hover:border-accent group-hover:text-accent-bright motion-safe:transition-colors motion-safe:duration-(--duration-control)">
          <Icon name={capability.icon} className="size-7" />
        </span>
        <span
          aria-hidden="true"
          className="border border-line px-1.5 py-0.5 type-micro text-steel"
        >
          {capability.id}
        </span>
      </div>
      <Heading className="mt-6 type-subheading text-bone">
        {capability.title}
      </Heading>
      <p className="mt-3 type-body text-steel">{capability.body}</p>
      <span className="mt-auto flex items-center gap-3 pt-6 type-control text-steel group-hover:text-bone">
        View the file
        <Chevrons className="text-accent" />
      </span>
    </Link>
  );
}
