import Link from "next/link";
import { ImageFrame } from "@/components/frames/ImageFrame";
import { Label } from "@/components/ui/Label";
import type { Project } from "@/lib/types";

/** The shared name that makes a cover travel between card and case study. */
export const coverTransition = (slug: string) => `cover-${slug}`;

type ProjectCardProps = {
  project: Project;
  /** h2 on the Work page, h3 under a section heading on the home page. */
  as?: "h2" | "h3";
  /** How wide the cover renders in this grid. */
  sizes: string;
};

/**
 * One file in a grid: cover, bracket label, title and summary, all one
 * link. The cover's alt is empty because the title already names the
 * project; repeating it would make the link's name long and noisy.
 */
export function ProjectCard({
  project,
  as: Heading = "h2",
  sizes,
}: ProjectCardProps) {
  return (
    <Link href={`/work/${project.slug}`} className="group block no-underline">
      <ImageFrame
        image={project.cover.src}
        alt=""
        sizes={sizes}
        size="md"
        ratio="16 / 10"
        transitionName={coverTransition(project.slug)}
      />
      <Label
        parts={[project.fileId, ...project.tags, String(project.year)]}
        className="mt-5"
      />
      <Heading className="mt-2 type-subheading text-bone decoration-1 underline-offset-4 group-hover:underline">
        {project.title}
      </Heading>
      <p className="mt-2 max-w-prose type-body text-steel">{project.summary}</p>
    </Link>
  );
}
