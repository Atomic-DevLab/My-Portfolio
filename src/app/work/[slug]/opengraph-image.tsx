import { plates, projectPlate } from "@/content/pages";
import { getProject, projects } from "@/content/projects";
import { site } from "@/content/site";
import { shareCard } from "../../_og/card";

export { contentType, size } from "../../_og/card";
export const alt = `A file from the archive of ${site.name}`;

/** Built ahead for every file, like the page itself. */
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

/** A file's share image: its own plate. */
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  return project
    ? shareCard(projectPlate(project), slug)
    : shareCard(plates.work, "work");
}
