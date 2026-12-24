import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/frames/Marks";
import { OutlineArt, outlineVars } from "@/components/frames/Outline";
import { Reveal } from "@/components/motion/Reveal";
import { ListTitle } from "@/components/ui/ListTitle";
import { reveal } from "@/lib/motion";
import { fitTitle } from "@/lib/type-fit";
import type { Project } from "@/lib/types";

/**
 * One file at a glance: its object, its name, and in plain words what it
 * is. The object stands alone on the panel's own dark; the words stand
 * under it, never on it. The whole card is the link.
 */
export function FileCard({
  project,
  as,
}: {
  project: Project;
  as?: "h2" | "h3";
}) {
  return (
    <Link
      href={`/work/${project.slug}`}
      data-tilt
      style={outlineVars({ tr: 26 })}
      className="file-card hud-outline group focus-visible:outline-offset-4"
    >
      <OutlineArt
        tone="inherit"
        fill="panel"
        className="text-line-strong group-hover:text-bone motion-safe:transition-colors motion-safe:duration-(--duration-control)"
      />
      <span aria-hidden="true" className="file-card-id type-micro">
        {project.fileId}
      </span>
      <span className="file-card-object">
        {project.object && (
          <Image
            src={project.object}
            alt=""
            sizes="(min-width: 64rem) 28vw, 100vw"
          />
        )}
      </span>
      <span className="file-card-words">
        <ListTitle as={as} title={fitTitle(project.title)} />
        <span className="type-body text-ash">{project.kind}</span>
      </span>
      <span className="file-card-foot">
        <span className="type-micro text-steel">
          {[...project.tags, project.year].join(" / ")}
        </span>
        <Arrow className="file-card-arrow" />
      </span>
    </Link>
  );
}

export function FileCards({
  projects,
  as,
}: {
  projects: readonly Project[];
  as?: "h2" | "h3";
}) {
  return (
    <ul className="file-cards">
      {projects.map((project, index) => (
        <li key={project.slug}>
          <Reveal className="h-full" delay={index * reveal.stagger}>
            <FileCard project={project} as={as} />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
