// Phase 1 stub. Phase 5 replaces this with the typed content model
// (docs/PLAN.md section 4.3), one folder per project.
export const projects = [{ slug: "nexus", title: "Nexus" }] as const;

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
