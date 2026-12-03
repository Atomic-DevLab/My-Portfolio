import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { ImageFrame } from "@/components/frames/ImageFrame";
import { Reveal } from "@/components/motion/Reveal";
import { Scene } from "@/components/motion/Scene";
import { FileSections } from "@/components/project/FileSections";
import { coverTransition } from "@/components/project/ProjectCard";
import { Label } from "@/components/ui/Label";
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
    <Scene>
      <article style={accent}>
        <Label
          decode
          parts={[project.fileId, ...project.tags, String(project.year)]}
        />
        <h1 className="mt-3 type-title">{project.title}</h1>
        <p className="mt-8 max-w-prose type-lead text-steel">
          {project.summary}
        </p>

        <dl className="mt-12 grid gap-6 border-t border-line pt-6 sm:grid-cols-[1fr_1fr_2fr]">
          <div>
            <dt className="type-control text-steel">Role</dt>
            <dd className="mt-2 type-body">{project.role}</dd>
          </div>
          <div>
            <dt className="type-control text-steel">Year</dt>
            <dd className="mt-2 type-body">{project.year}</dd>
          </div>
          <div>
            <dt className="type-control text-steel">Tools</dt>
            <dd className="mt-2 type-body">{project.tools.join(", ")}</dd>
          </div>
        </dl>

        <ImageFrame
          image={project.cover.src}
          alt={project.cover.alt}
          sizes="(min-width: 1440px) 1344px, calc(100vw - 2rem)"
          preload
          transitionName={coverTransition(project.slug)}
          className="mt-12"
        />

        <div className="mt-20">
          <FileSections sections={project.sections} />
        </div>

        <Reveal className="mt-24 border-t border-line pt-8">
          <p className="type-control text-steel">Next file</p>
          <Link
            href={`/work/${next.slug}`}
            className="group mt-3 inline-block no-underline"
          >
            <span className="type-heading text-bone decoration-1 underline-offset-8 group-hover:underline">
              {next.title}
            </span>
          </Link>
        </Reveal>
      </article>
    </Scene>
  );
}
