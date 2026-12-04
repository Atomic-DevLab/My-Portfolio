import type { Category, Project } from "@/lib/types";
import { dossier } from "./dossier";
import { nexus } from "./nexus";
import { projectSlugs } from "./slugs";
import { talos } from "./talos";

/**
 * Every file in the archive, in display order (by file ID). The five brand
 * projects return as MA-002 to MA-006 when their real content arrives
 * (D26); until then the archive shows only true files.
 */
export const projects: readonly Project[] = [talos, nexus, dossier];

// next.config.ts routes unknown slugs using slugs.ts, so that list must
// match the projects exactly. A mismatch stops the build here.
const listed = new Set<string>(projectSlugs);
const missing = projects.filter((project) => !listed.has(project.slug));
if (missing.length > 0 || listed.size !== projects.length) {
  throw new Error(
    `src/content/projects/slugs.ts is out of date. Expected: ${projects
      .map((project) => project.slug)
      .join(", ")}`,
  );
}

/** Files shown on the home page. */
export const featured: readonly Project[] = projects;

export const categories: Record<Category, string> = {
  branding: "Branding",
  software: "Software",
};

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

/** The file after this one, wrapping around to the first. */
export function nextProject(slug: string) {
  const index = projects.findIndex((project) => project.slug === slug);
  return projects[(index + 1) % projects.length];
}

/** The number part of a file ID: "MA-007" gives "007". */
export function fileNumber(fileId: string) {
  return fileId.split("-").at(-1) ?? fileId;
}
