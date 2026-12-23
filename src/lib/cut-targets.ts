import type { Category } from "./types";

/**
 * What the scene cut's screen says about the page it opens (D29). Real
 * data only (CLAUDE.md Design): the page's number and title as the page
 * itself shows them, its in-world name, one line of facts and its place.
 */
export type CutTarget = {
  path: string;
  /** The number over the page's title, or the file ID. */
  code: string;
  /** The in-world name from the glossary: "Archive", "File". */
  kicker: string;
  /** The page's h1. */
  title: string;
  /** One line of real facts. */
  meta: string;
  /** Its place among the sections, or among the files: "02 / 04". */
  position: string;
};

type Input = {
  name: string;
  role: string;
  base: string;
  zone: string;
  nav: readonly { href: string; label: string; world: string }[];
  projects: readonly {
    slug: string;
    fileId: string;
    title: string;
    category: Category;
    year: number;
  }[];
  categories: Record<Category, string>;
};

const pad = (value: number) => String(value).padStart(2, "0");

/** Every page's target, keyed by path. Built on the server from content. */
export function buildCutTargets(input: Input): Record<string, CutTarget> {
  const files = input.projects.length;
  const sections = [
    { href: "/", label: input.name, world: "Dossier" },
    ...input.nav,
  ];
  const facts: Record<string, string> = {
    "/": input.role,
    "/work": `${pad(files)} files`,
    "/about": input.role,
    "/contact": `${input.base} // ${input.zone}`,
  };

  const targets: Record<string, CutTarget> = {};
  sections.forEach((section, index) => {
    targets[section.href] = {
      path: section.href,
      code: section.href === "/" ? "MA-000" : String(index).padStart(3, "0"),
      kicker: section.world,
      title: section.label,
      meta: facts[section.href] ?? section.world,
      position: `${pad(index + 1)} / ${pad(sections.length)}`,
    };
  });
  input.projects.forEach((project, index) => {
    const path = `/work/${project.slug}`;
    targets[path] = {
      path,
      code: project.fileId,
      kicker: "File",
      title: project.title,
      meta: `${input.categories[project.category]} // ${project.year}`,
      position: `${pad(index + 1)} / ${pad(files)}`,
    };
  });
  return targets;
}

/** The target for a path; an unknown path says so instead of guessing. */
export function cutTargetFor(
  path: string,
  targets: Record<string, CutTarget>,
): CutTarget {
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path;
  return (
    targets[clean] ?? {
      path: clean,
      code: "404",
      kicker: "Route",
      title: "Not found",
      meta: clean,
      position: "-- / --",
    }
  );
}
