import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { PageShell } from "@/components/page/PageShell";
import { FileCover } from "@/components/project/FileCover";
import { FileSections } from "@/components/project/FileSections";
import { NextFile } from "@/components/project/NextFile";
import { SpecSheet } from "@/components/project/SpecSheet";
import {
  fileNumber,
  getProject,
  nextProject,
  projects,
} from "@/content/projects";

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
    ? { title: project.title, description: project.summary }
    : { title: "Page not found" };
}

export default async function FilePage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const next = nextProject(slug);

  // A project can set its own accent for this page (D2).
  const accent = project.accent
    ? ({ "--accent": project.accent } as CSSProperties)
    : undefined;

  return (
    <div style={accent}>
      <PageShell
        as="article"
        backdrop={fileNumber(project.fileId)}
        plate={{
          label: [project.fileId, ...project.tags, String(project.year)],
          decode: true,
          title: project.title,
          number: fileNumber(project.fileId),
          lead: project.summary,
        }}
        cta={{
          href: "/contact",
          label: "Start a conversation",
          prompt: "Want to talk about this file?",
        }}
      >
        <div className="grid grid-cols-1 items-start gap-block lg:grid-cols-12">
          <div data-form-plane="left" className="lg:col-span-4">
            <SpecSheet project={project} />
          </div>
          <div data-form-plane="right" className="lg:col-span-8">
            <FileCover
              project={project}
              variant="hero"
              sizes="(min-width: 1024px) 60vw, calc(100vw - 2rem)"
              preload
            />
          </div>
        </div>

        <FileSections sections={project.sections} />

        <Reveal>
          <NextFile next={next} />
        </Reveal>
      </PageShell>
    </div>
  );
}
