import type { Category, Project } from "@/lib/types";
import { nexus } from "./nexus";
import { placeholders } from "./placeholders";
import { talos } from "./talos";

/** Every file in the archive, in display order. */
export const projects: readonly Project[] = [talos, ...placeholders, nexus];

/** Files shown on the home page: the ones with real content first. */
export const featured: readonly Project[] = [talos, nexus];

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
