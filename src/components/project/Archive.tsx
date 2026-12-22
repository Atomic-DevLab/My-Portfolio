"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Arrow } from "@/components/frames/Marks";
import { chamferClipPath, insetChamfer } from "@/components/frames/geometry";
import { Outline } from "@/components/frames/Outline";
import { Reveal } from "@/components/motion/Reveal";
import { Label } from "@/components/ui/Label";
import { MorphTitle } from "@/components/ui/MorphTitle";
import { cn } from "@/lib/cn";
import { titleLines } from "@/lib/type-fit";
import type { Category, Project } from "@/lib/types";
import { FileCover } from "./FileCover";

type Filter = "all" | Category;

const filters: { value: Filter; label: string; href: string }[] = [
  { value: "all", label: "All", href: "/work" },
  { value: "branding", label: "Branding", href: "/work?type=branding" },
  { value: "software", label: "Software", href: "/work?type=software" },
];

const SIZES = "(min-width: 1440px) 740px, (min-width: 1024px) 55vw, 100vw";

/** The longest title that stays on one line in the list, in letters. */
const ONE_LINE = 14;

/** The pane's cut corner, and the gap between its frame and the cover. */
const CUT = 22;
const GAP = 6;
const coverCut = chamferClipPath({ tr: `${insetChamfer(CUT, GAP)}px` });

/**
 * Reads the filter from the URL (`/work?type=branding`), so a filtered view
 * can be shared and the back button undoes a filter change. The page
 * renders <ArchiveView active="all"> as the static fallback, so the full
 * list is in the HTML before any JavaScript runs.
 */
export function Archive({ projects }: { projects: readonly Project[] }) {
  const requested = useSearchParams().get("type");
  const active =
    filters.find((filter) => filter.value === requested)?.value ?? "all";
  return <ArchiveView projects={projects} active={active} />;
}

export function ArchiveView({
  projects,
  active,
}: {
  projects: readonly Project[];
  active: Filter;
}) {
  const shown =
    active === "all"
      ? projects
      : projects.filter((project) => project.category === active);

  return (
    <div data-form-plane="bottom">
      {/* HUD tabs (T-012 tags, SurveilTrack tabs): cut-corner hairline
          boxes, the current one in bone with a red square. */}
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-line pb-4">
        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap gap-2"
        >
          {filters.map((filter) => {
            const current = filter.value === active;
            return (
              <Link
                key={filter.value}
                href={filter.href}
                scroll={false}
                aria-current={current ? "true" : undefined}
                className="group no-underline focus-visible:outline-offset-4"
              >
                <Outline
                  as="span"
                  cuts={{ tr: 8 }}
                  tone="inherit"
                  fill={current ? "panel-raised" : "none"}
                  className={cn(
                    "flex min-h-11 items-center gap-2 px-4 type-control motion-safe:transition-colors motion-safe:duration-(--duration-control)",
                    current
                      ? "text-bone"
                      : "text-line-strong group-hover:text-steel",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5",
                      current ? "bg-accent" : "border border-line-strong",
                    )}
                  />
                  <span
                    className={
                      current ? "text-bone" : "text-steel group-hover:text-bone"
                    }
                  >
                    {filter.label}
                  </span>
                </Outline>
              </Link>
            );
          })}
        </div>
        <p aria-live="polite" className="type-label text-steel">
          <span aria-hidden="true">[ </span>
          {String(shown.length).padStart(2, "0")}{" "}
          {shown.length === 1 ? "file" : "files"}
          <span aria-hidden="true"> ]</span>
        </p>
      </div>
      <Reveal className="browser-room mt-stack">
        <Files projects={shown} />
      </Reveal>
    </div>
  );
}

/**
 * The archive as a file browser (D38, poster.css `.browser`): the titles in
 * a list, and beside them, large, the file of the current one: the last one
 * pointed at or focused. Every file and its cover are in the HTML from the
 * start; on a narrow screen they stand one under the other. A whole entry,
 * its pane included, is one link.
 */
function Files({ projects }: { projects: readonly Project[] }) {
  const [current, setCurrent] = useState(projects[0]?.slug);
  // A filter may have taken the current file away: then the first one is.
  const on = projects.some((project) => project.slug === current)
    ? current
    : projects[0]?.slug;
  return (
    <ul className="browser">
      {projects.map((project, index) => {
        const show = () => setCurrent(project.slug);
        const isOn = project.slug === on;
        return (
          <li key={project.slug} data-on={isOn ? "" : undefined}>
            <Link
              href={`/work/${project.slug}`}
              onPointerEnter={show}
              onFocus={show}
              className="browser-file group focus-visible:outline-offset-4"
            >
              <span className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "browser-mark hidden lg:block",
                    isOn && "bg-accent",
                  )}
                />
                <Label
                  parts={[
                    project.fileId,
                    ...project.tags,
                    String(project.year),
                  ]}
                />
              </span>
              <MorphTitle
                as="h2"
                lines={
                  project.title.length > ONE_LINE
                    ? titleLines(project.title)
                    : [project.title]
                }
                className="browser-title"
              />
              <div className="browser-view">
                <div className="browser-pane">
                  <Outline
                    cuts={{ tr: CUT }}
                    tone="steel"
                    fill="panel"
                    style={{ padding: GAP }}
                  >
                    <div
                      className="browser-cover"
                      style={{ clipPath: coverCut }}
                    >
                      {/* The first file is near the Work page's first
                          screen. */}
                      <FileCover
                        project={project}
                        variant="sheet"
                        sizes={SIZES}
                        preload={index === 0}
                      />
                    </div>
                  </Outline>
                  <div className="browser-about">
                    <p className="type-body text-ash">{project.summary}</p>
                    <span className="flex items-center gap-4 type-control whitespace-nowrap text-bone">
                      Open the file
                      <Arrow className="browser-arrow" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
