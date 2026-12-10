"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Outline } from "@/components/frames/Outline";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/cn";
import { reveal } from "@/lib/motion";
import type { Category, Project } from "@/lib/types";
import { ProjectCard } from "./ProjectCard";

type Filter = "all" | Category;

const filters: { value: Filter; label: string; href: string }[] = [
  { value: "all", label: "All", href: "/work" },
  { value: "branding", label: "Branding", href: "/work?type=branding" },
  { value: "software", label: "Software", href: "/work?type=software" },
];

const SIZES = "(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw";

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
                      current ? "bg-accent" : "bg-transparent",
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
      <ul className="mt-block grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((project, index) => (
          <li key={project.slug}>
            {/* A small stagger across each row of three. */}
            <Reveal delay={(index % 3) * reveal.stagger} className="h-full">
              {/* The first file is on the Work page's first screen. */}
              <ProjectCard
                project={project}
                sizes={SIZES}
                preload={index === 0}
              />
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}
