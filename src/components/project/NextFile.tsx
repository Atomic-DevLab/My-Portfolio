import Link from "next/link";
import { CornerBrackets } from "@/components/frames/CornerBrackets";
import { Chevrons } from "@/components/frames/Marks";
import { Outline } from "@/components/frames/Outline";
import type { Project } from "@/lib/types";

/**
 * The link to the next file (D26): a wide panel with the file ID, its
 * title and `>>` chevrons. The frame turns red on hover.
 */
export function NextFile({ next }: { next: Project }) {
  return (
    <Link
      href={`/work/${next.slug}`}
      className="group relative block no-underline focus-visible:outline-hidden"
    >
      <Outline
        cuts={{ tl: 14, br: 14 }}
        tone="inherit"
        fill="panel"
        className="flex items-center justify-between gap-6 p-panel text-line-strong group-hover:text-accent group-focus-visible:text-bone motion-safe:transition-colors motion-safe:duration-(--duration-control)"
      >
        <span className="grid gap-2">
          <span className="type-label text-steel">
            Next file <span aria-hidden="true">{"//"}</span> {next.fileId}
          </span>
          <span className="type-heading text-bone">{next.title}</span>
        </span>
        <Chevrons className="text-accent" />
      </Outline>
      <CornerBrackets
        size={8}
        offset={6}
        className="text-bone opacity-0 group-focus-visible:opacity-100"
      />
    </Link>
  );
}
