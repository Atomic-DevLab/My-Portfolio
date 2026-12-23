import Link from "next/link";
import type { CSSProperties } from "react";
import { Arrow, Barcode } from "@/components/frames/Marks";
import { OutlineArt, outlineVars } from "@/components/frames/Outline";
import { PosterTitle, TitleRule } from "@/components/page/PosterTitle";
import { Label } from "@/components/ui/Label";
import { cn } from "@/lib/cn";
import type { Project } from "@/lib/types";
import { FileCover } from "./FileCover";
import { SheetList } from "./SheetList";

/** The still is wider than a large window's sheet: it is cut at the sides. */
const SIZES = "(min-width: 1760px) 86vw, (min-width: 1440px) 1344px, 100vw";

/**
 * One file as a sheet of the dossier (D39): a folder tab with its ID, and in
 * the folder a film's title card. The cover is as large as the sheet, the
 * title runs across its foot on a hairline, and the credits hang under it.
 * The whole sheet is the link, and it turns to face the pointer (Tilt.tsx)
 * with the cover lying a little deeper than the title.
 */
export function FileSheet({
  project,
  as,
}: {
  project: Project;
  as?: "h2" | "h3";
}) {
  const facts = [...project.tags, String(project.year)];
  return (
    <Link
      href={`/work/${project.slug}`}
      data-tilt
      style={outlineVars({ tr: 26 })}
      className="file-sheet hud-outline group focus-visible:outline-offset-4"
    >
      <OutlineArt
        tone="inherit"
        fill="panel"
        className="text-line-strong group-hover:text-bone motion-safe:transition-colors motion-safe:duration-(--duration-control)"
      />
      <div className="file-sheet-strip">
        <span aria-hidden="true" className="file-sheet-tab type-control">
          {project.fileId}
        </span>
        <span className="hidden sm:block">
          <Label parts={facts} />
        </span>
        <Barcode
          value={project.fileId}
          height={14}
          className="ml-auto text-steel"
        />
      </div>
      <div className="file-sheet-body">
        <div className="file-sheet-cover">
          <div data-tilt-deep className="size-full">
            <FileCover project={project} variant="sheet" sizes={SIZES} />
          </div>
        </div>
        <div className="file-sheet-words">
          <PosterTitle as={as} text={project.title} boot={false} />
          <TitleRule />
          <div className="file-sheet-credits">
            {/* On a phone the strip is too short for it. */}
            <Label parts={facts} className="sm:hidden" />
            <p className="type-body text-ash">{project.summary}</p>
            <span className="flex items-center gap-4 type-control whitespace-nowrap text-bone">
              Open the file
              <Arrow className="file-sheet-arrow" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

/** Tabs step across the sheets like those of real folders, and start again
 *  after this many. A covered sheet leaves its tab in sight. */
const TABS = 4;

/**
 * The files as a stack (D38). On a wide screen every sheet stops under the
 * header and the next one slides over it, a tab lower, while the covered
 * one sinks back into the space. So each file has the screen to itself,
 * and the stack grows as you read. Plain CSS (poster.css, `.file-stack`):
 * sticky positions, and a scroll-driven animation for the sinking. Only
 * the keyboard needs JavaScript (SheetList.tsx). On a phone, and in
 * reduced motion, it is a list.
 */
export function FileStack({
  projects,
  as,
}: {
  projects: readonly Project[];
  as?: "h2" | "h3";
}) {
  const last = projects.length - 1;
  const scope = projects.map((_, index) => `--file-${index}`).join(", ");
  return (
    <SheetList
      className="file-stack"
      style={
        {
          "--files": Math.min(projects.length, TABS),
          timelineScope: scope,
        } as CSSProperties
      }
    >
      {projects.map((project, index) => (
        <li
          key={project.slug}
          style={
            {
              "--file": index % TABS,
              viewTimelineName: `--file-${index}`,
            } as CSSProperties
          }
        >
          <div
            className={cn(index < last && "file-sinks")}
            style={
              index < last
                ? { animationTimeline: `--file-${index + 1}` }
                : undefined
            }
          >
            {/* It swings up like every block (space.css, `hang`), but is
                never see-through: it slides over the sheet before it. */}
            <div data-reveal="" style={{ "--lens": "160rem" } as CSSProperties}>
              <FileSheet project={project} as={as} />
            </div>
          </div>
        </li>
      ))}
    </SheetList>
  );
}
