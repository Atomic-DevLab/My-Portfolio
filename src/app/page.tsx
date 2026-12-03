import { Scene } from "@/components/motion/Scene";
import { Reveal } from "@/components/motion/Reveal";
import { ProjectCard } from "@/components/project/ProjectCard";
import { ButtonLink } from "@/components/ui/Button";
import { featured } from "@/content/projects";
import { site } from "@/content/site";
import { reveal } from "@/lib/motion";

const CARD_SIZES = "(min-width: 768px) 45vw, 100vw";

export default function HomePage() {
  return (
    <Scene>
      <h1 className="type-display">{site.name}</h1>
      <p className="mt-4 type-subheading text-steel">{site.role}</p>
      <p className="mt-12 max-w-prose type-lead">{site.tagline}</p>
      <p className="mt-4 max-w-prose type-body text-steel">{site.intro}</p>
      <div className="mt-10 flex flex-wrap gap-4">
        <ButtonLink href="/work">Explore my work</ButtonLink>
        <ButtonLink href="/about" variant="outline">
          More about me
        </ButtonLink>
      </div>

      <section
        aria-labelledby="selected-work"
        className="mt-28 border-t border-line pt-12"
      >
        <h2 id="selected-work" className="type-heading">
          Selected work
        </h2>
        <ul className="mt-10 grid gap-x-8 gap-y-16 md:grid-cols-2">
          {featured.map((project, index) => (
            <li key={project.slug}>
              <Reveal delay={index * reveal.stagger}>
                <ProjectCard project={project} as="h3" sizes={CARD_SIZES} />
              </Reveal>
            </li>
          ))}
        </ul>
      </section>
    </Scene>
  );
}
