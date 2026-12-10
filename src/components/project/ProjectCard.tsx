import Link from "next/link";
import { CornerBrackets } from "@/components/frames/CornerBrackets";
import { chamferClipPath, insetChamfer } from "@/components/frames/geometry";
import { Barcode } from "@/components/frames/Marks";
import { Outline } from "@/components/frames/Outline";
import { Label } from "@/components/ui/Label";
import type { Project } from "@/lib/types";
import { FileCover } from "./FileCover";

export { coverTransition } from "./FileCover";

/** The card's corner cut, and the inner diagonal running parallel to it. */
const CUT = 22;
/** Space between the frame and the cover, in px. */
const GAP = 6;
// The cover's own cut keeps it clear of both diagonals.
const coverClip = chamferClipPath({ tr: `${insetChamfer(CUT, GAP) + 8}px` });

type ProjectCardProps = {
  project: Project;
  /** h2 on the Work page, h3 under a section heading on the home page. */
  as?: "h2" | "h3";
  /** How wide the cover renders in this grid. */
  sizes: string;
  /** Load the cover early: the card is part of the first screen. */
  preload?: boolean;
};

/**
 * One file in a grid (D26), after the КИБЕРСИСТЕМ team cards: a hairline
 * frame with a doubled corner cut, the cover, a title row with the file's
 * barcode, its label and summary. The frame turns red on hover and the
 * brackets lock on with the keyboard. One link for the whole card.
 */
export function ProjectCard({
  project,
  as: Heading = "h2",
  sizes,
  preload = false,
}: ProjectCardProps) {
  return (
    <Link
      href={`/work/${project.slug}`}
      className="group relative block h-full no-underline focus-visible:outline-hidden"
    >
      <Outline
        data-boot-frame
        cuts={{ tr: CUT }}
        tone="inherit"
        fill="panel"
        className="flex h-full flex-col text-line-strong group-hover:text-bone group-focus-visible:text-bone motion-safe:transition-colors motion-safe:duration-(--duration-control)"
      >
        {/* The second, inner diagonal of the doubled corner. */}
        <svg
          aria-hidden="true"
          focusable="false"
          className="hud-diagonal absolute top-0 right-0"
          width={CUT}
          height={CUT}
          viewBox={`0 0 ${CUT} ${CUT}`}
        >
          <line x1={0} y1={8} x2={CUT - 8} y2={CUT} />
        </svg>
        <div style={{ padding: GAP }}>
          <div style={{ clipPath: coverClip }}>
            <FileCover
              project={project}
              variant="card"
              sizes={sizes}
              preload={preload}
            />
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-line px-4 py-3">
          <Heading className="type-subheading text-bone">
            {project.title}
          </Heading>
          <Barcode value={project.fileId} height={14} className="text-steel" />
        </div>
        <div className="px-4 pb-5">
          <Label
            parts={[project.fileId, ...project.tags, String(project.year)]}
          />
          <p className="mt-3 type-body text-steel">{project.summary}</p>
        </div>
      </Outline>
      <CornerBrackets
        size={8}
        offset={6}
        className="text-bone opacity-0 group-focus-visible:opacity-100"
      />
    </Link>
  );
}
