"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useState,
  type CSSProperties,
} from "react";
import { Arrow } from "@/components/frames/Marks";
import { Outline } from "@/components/frames/Outline";
import { Reveal } from "@/components/motion/Reveal";
import { ListTitle } from "@/components/ui/ListTitle";
import { bootAt } from "@/lib/choreography";
import { cn } from "@/lib/cn";
import { reveal } from "@/lib/motion";
import { showFile } from "@/lib/space-store";
import type { FittedTitle } from "@/lib/type-fit";
import type { Category, Project } from "@/lib/types";

type Filter = "all" | Category;

/** A file, and its title as the server fitted it (type-fit.ts): the widths
 *  it is worked out from never reach the browser. */
export type ArchiveFile = Project & { fitted: FittedTitle };

const filters: { value: Filter; label: string; href: string }[] = [
  { value: "all", label: "All", href: "/work" },
  { value: "branding", label: "Branding", href: "/work?type=branding" },
  { value: "software", label: "Software", href: "/work?type=software" },
];

/**
 * The archive: the filter tabs and the files. The full list is in the
 * static HTML, before any JavaScript runs. Once the page is awake the
 * filter comes from the address (AddressFilter), and the list stays the
 * same elements: drawn anew, it would be born a second time.
 *
 * Its birth (boot.css): the tabs come on one by one, then the files, line
 * by line, while the first one's object comes out of the dark. A file that
 * starts below the screen is born as it is reached (Reveal).
 */
export function Archive({ projects }: { projects: readonly ArchiveFile[] }) {
  const [active, setActive] = useState<Filter>("all");
  const shown =
    active === "all"
      ? projects
      : projects.filter((project) => project.category === active);

  return (
    <div className="browser-block">
      {/* HUD tabs (T-012 tags, SurveilTrack tabs): cut-corner hairline
          boxes, the current one in bone with a red square. On a phone their
          letters stand closer, so all of them fit one row. */}
      <div
        data-boot-rows
        className="flex flex-wrap items-center justify-between gap-4"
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
      <div className="browser-room mt-6">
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
 * The archive as a file browser (D38, D41, poster.css `.browser`): one line
 * for every file, and for the current one its object, large, and what it is
 * about. The current file is the last one pointed at or focused. All of it
 * is in the HTML from the start; on a narrow screen the files stand one
 * under the other, each complete.
 *
 * The link is the line, so its name is short and its box is what it looks
 * like. On a narrow screen it reaches over the whole file; on a wide one
 * the arrow is a second way in for the pointer only.
 */
function Files({ projects }: { projects: readonly ArchiveFile[] }) {
  const [current, setCurrent] = useState(projects[0]?.slug);
  // A filter may have taken the current file away: then the first one is.
  const on = projects.some((project) => project.slug === current)
    ? current
    : projects[0]?.slug;
  // Its object stands in the space behind the page (engine.ts); the picture
  // here is for where that cannot run, and for narrow screens.
  useEffect(() => {
    if (on) showFile(`/work/${on}`);
  }, [on]);
  return (
    <ul
      className="browser"
      style={{ "--files": projects.length } as CSSProperties}
    >
      {projects.map((project, index) => {
        const href = `/work/${project.slug}`;
        const show = () => setCurrent(project.slug);
        const isOn = project.slug === on;
        // Only the first file is part of the page's own birth.
        const first = index === 0 ? "" : undefined;
        return (
          <li
            key={project.slug}
            data-on={isOn ? "" : undefined}
            style={{ "--file": index + 1 } as CSSProperties}
          >
            <Reveal className="browser-cell" delay={index * reveal.stagger}>
              <Link
                href={href}
                onPointerEnter={show}
                onFocus={show}
                data-lock
                data-boot-row
                style={bootAt(filters.length + 1 + index)}
                className="browser-file"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "browser-mark hidden lg:block",
                    isOn && "bg-accent",
                  )}
                />
                <span aria-hidden="true" className="type-micro text-steel">
                  {project.fileId}
                </span>
                <ListTitle
                  as="h2"
                  title={project.fitted}
                  className="browser-title"
                />
                <span className="browser-kind type-body text-ash">
                  {project.kind}
                </span>
              </Link>
              <div data-boot-object={first} className="browser-view">
                {project.object && (
                  <Image
                    src={project.object}
                    alt=""
                    sizes="(min-width: 64rem) 40vw, 24rem"
                    preload={index === 0}
                  />
                )}
              </div>
              <div className="browser-about">
                <p
                  data-boot-scan={first}
                  style={bootAt(filters.length + projects.length)}
                  className="type-body text-ash"
                >
                  {project.summary}
                </p>
                <Link
                  href={href}
                  aria-hidden="true"
                  tabIndex={-1}
                  data-boot-flick={first}
                  style={bootAt(filters.length + projects.length + 4)}
                  className="browser-open"
                >
                  Open the file
                  <Arrow className="browser-arrow" />
                </Link>
              </div>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
