"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useLayoutEffect, useState } from "react";
import { Arrow } from "@/components/frames/Marks";
import { chamferClipPath, insetChamfer } from "@/components/frames/geometry";
import { Outline } from "@/components/frames/Outline";
import { Reveal } from "@/components/motion/Reveal";
import { Label } from "@/components/ui/Label";
import { ListTitle } from "@/components/ui/ListTitle";
import { bootAt } from "@/lib/choreography";
import { cn } from "@/lib/cn";
import { reveal } from "@/lib/motion";
import type { FittedTitle } from "@/lib/type-fit";
import type { Category, Project } from "@/lib/types";
import { FileCover } from "./FileCover";

type Filter = "all" | Category;

/** A file, and its title as the server fitted it (type-fit.ts): the widths
 *  it is worked out from never reach the browser. */
export type ArchiveFile = Project & { fitted: FittedTitle };

const filters: { value: Filter; label: string; href: string }[] = [
  { value: "all", label: "All", href: "/work" },
  { value: "branding", label: "Branding", href: "/work?type=branding" },
  { value: "software", label: "Software", href: "/work?type=software" },
];

const SIZES =
  "(min-width: 1760px) 42vw, (min-width: 1440px) 740px, (min-width: 1024px) 55vw, 100vw";

/** The pane's cut corner, and the gap between its frame and the cover. */
const CUT = 22;
const GAP = 6;
const coverCut = chamferClipPath({ tr: `${insetChamfer(CUT, GAP)}px` });

/**
 * The archive: the filter tabs and the files. The full list is in the
 * static HTML, before any JavaScript runs. Once the page is awake the
 * filter comes from the address (AddressFilter), and the list stays the
 * same elements: drawn anew, it would be born a second time.
 *
 * Its birth (boot.css): the tabs come on one by one, and the files with
 * everything else below the first screen. If they start below the screen
 * they are left to their own birth, as each is reached (Reveal).
 */
export function Archive({ projects }: { projects: readonly ArchiveFile[] }) {
  const [active, setActive] = useState<Filter>("all");
  const [below, setBelow] = useState(false);
  const attach = useCallback((node: HTMLDivElement | null) => {
    if (node && node.getBoundingClientRect().top > window.innerHeight)
      setBelow(true);
  }, []);
  const shown =
    active === "all"
      ? projects
      : projects.filter((project) => project.category === active);

  return (
    <div data-form-plane="bottom">
      {/* HUD tabs (T-012 tags, SurveilTrack tabs): cut-corner hairline
          boxes, the current one in bone with a red square. On a phone their
          letters stand closer, so all of them fit one row. */}
      <div
        data-boot-rows
        className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-line pb-4"
      >
        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap gap-2 max-sm:gap-1.5 max-sm:[--tracking-control:0]"
        >
          {filters.map((filter, index) => {
            const current = filter.value === active;
            return (
              <Link
                key={filter.value}
                href={filter.href}
                scroll={false}
                aria-current={current ? "true" : undefined}
                data-boot-flick
                style={bootAt(index)}
                className="group no-underline focus-visible:outline-offset-4"
              >
                <Outline
                  as="span"
                  cuts={{ tr: 8 }}
                  tone="inherit"
                  fill={current ? "panel-raised" : "none"}
                  className={cn(
                    "flex min-h-11 items-center gap-2 px-4 type-control motion-safe:transition-colors motion-safe:duration-(--duration-control) max-sm:px-2.5",
                    current
                      ? "text-bone"
                      : "text-line-strong group-hover:text-bone",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5",
                      current ? "bg-accent" : "border border-line-strong",
                    )}
                  />
                  <span className={current ? "text-bone" : "text-steel"}>
                    {filter.label}
                  </span>
                </Outline>
              </Link>
            );
          })}
        </div>
        <p
          aria-live="polite"
          data-boot-flick
          style={bootAt(filters.length)}
          className="type-label text-steel"
        >
          <span aria-hidden="true">[ </span>
          {String(shown.length).padStart(2, "0")}{" "}
          {shown.length === 1 ? "file" : "files"}
          <span aria-hidden="true"> ]</span>
        </p>
      </div>
      <div
        ref={attach}
        data-boot-rest={below ? undefined : true}
        className="browser-room mt-stack"
      >
        <Files projects={shown} />
      </div>
      <Suspense>
        <AddressFilter onChange={setActive} />
      </Suspense>
    </div>
  );
}

/**
 * Reads the filter from the address (`/work?type=branding`), so a filtered
 * view can be shared and the back button undoes a filter change. Only the
 * browser knows the address, so Next.js leaves whatever reads it out of the
 * static HTML: hence a part of its own, without anything to show.
 */
function AddressFilter({ onChange }: { onChange: (filter: Filter) => void }) {
  const requested = useSearchParams().get("type");
  const active =
    filters.find((filter) => filter.value === requested)?.value ?? "all";
  // Before the browser paints: the old list is never seen for a moment.
  useLayoutEffect(() => onChange(active), [active, onChange]);
  return null;
}

/**
 * The archive as a file browser (D38, D39, poster.css `.browser`): the titles in
 * a list, and beside them, large, the file of the current one: the last one
 * pointed at or focused. Every file and its cover are in the HTML from the
 * start; on a narrow screen they stand one under the other. A whole entry,
 * its pane included, is one link, and is born on its own as it is reached.
 */
function Files({ projects }: { projects: readonly ArchiveFile[] }) {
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
            <Reveal className="browser-cell" delay={index * reveal.stagger}>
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
                <ListTitle
                  as="h2"
                  title={project.fitted}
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
                          variant="pane"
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
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
