"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
    <>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-line pb-4">
        <div
          role="group"
          aria-label="Filter by category"
          className="flex gap-6"
        >
          {filters.map((filter) => {
            const current = filter.value === active;
            return (
              <Link
                key={filter.value}
                href={filter.href}
                scroll={false}
                aria-current={current ? "true" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 type-control no-underline motion-safe:transition-colors motion-safe:duration-(--duration-control) motion-safe:ease-out-strong",
                  current ? "text-bone" : "text-steel hover:text-bone",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5",
                    current ? "bg-accent" : "bg-transparent",
                  )}
                />
                {filter.label}
              </Link>
            );
          })}
        </div>
        <p aria-live="polite" className="type-micro text-steel">
          {shown.length} {shown.length === 1 ? "file" : "files"}
        </p>
      </div>
      <ul className="mt-12 grid gap-x-8 gap-y-16 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((project, index) => (
          <li key={project.slug}>
            {/* A small stagger across each row of three. */}
            <Reveal delay={(index % 3) * reveal.stagger}>
              <ProjectCard project={project} sizes={SIZES} />
            </Reveal>
          </li>
        ))}
      </ul>
    </>
  );
}
