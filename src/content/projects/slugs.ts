/**
 * Every project's URL slug, in plain data. next.config.ts reads this list
 * (it cannot load the project files, which import images) to send unknown
 * /work/* addresses to the static 404 page (D24). index.ts stops the build
 * if this list and the projects ever disagree.
 */
export const projectSlugs = ["project-talos", "nexus", "the-dossier"] as const;
