import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/projects";

// Prerender every known project at build time. With Cache Components on,
// this must return at least one entry, and `dynamicParams` is not allowed:
// unknown slugs reach the page at request time and get notFound() below.
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  return { title: project ? project.title : "File not found" };
}

export default async function ProjectPage({
  params,
}: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <>
      <h1 className="text-3xl font-bold uppercase">{project.title}</h1>
      <p className="mt-6 max-w-prose">
        PLACEHOLDER: case study content arrives in Phase 5.
      </p>
    </>
  );
}
