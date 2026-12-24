import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { PageShell } from "@/components/page/PageShell";
import { DataRows } from "@/components/panels/DataRows";
import { FileSections } from "@/components/project/FileSections";
import { projectPlate } from "@/content/pages";
import { pageMetadata } from "@/lib/metadata";
import { getProject, nextProject, projects } from "@/content/projects";

// Prerender every file at build time. With Cache Components on, this must
// return at least one entry, and `dynamicParams` is not allowed: unknown
// slugs reach the page and get notFound() below.
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  return project
    ? pageMetadata({
        title: project.title,
        description: project.summary,
        path: `/work/${project.slug}`,
      })
    : { title: "Page not found" };
}

export default async function FilePage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  // A project can set its own accent for this page (D2).
  const accent = project.accent
    ? ({ "--accent": project.accent } as CSSProperties)
    : undefined;

  return (
    <div style={accent}>
      <PageShell
        as="article"
        path={`/work/${project.slug}`}
        plate={{ ...projectPlate(project), decode: true }}
        opening={
          <DataRows
            bootFrom={3}
            rows={[
              ["Role", project.role],
              ["Focus", project.tools.join(", ")],
              ["Year", project.year],
            ]}
          />
        }
        next={nextProject(slug)}
        cta={{
          href: "/contact",
          label: "Start a conversation",
          prompt: "Want to talk about this file?",
        }}
      >
        <FileSections sections={project.sections} />
      </PageShell>
    </div>
  );
}
