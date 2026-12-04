import { Reveal } from "@/components/motion/Reveal";
import { PageShell } from "@/components/page/PageShell";
import { SectionBar } from "@/components/page/SectionBar";
import { IconTile } from "@/components/panels/IconTile";
import { IdCard } from "@/components/panels/IdCard";
import { ProjectCard } from "@/components/project/ProjectCard";
import { ButtonLink } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { capabilities } from "@/content/capabilities";
import { featured } from "@/content/projects";
import { site } from "@/content/site";
import { reveal } from "@/lib/motion";

const CARD_SIZES = "(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw";

/*
  The dossier's cover (D26). Its hero follows the КИБЕРСИСТЕМ home page
  and the T-012 HUD composition: the name and pitch on the left, the
  operator's ID card on the right as the page's one focal element (and
  its one glow), over the backdrop's outlined monogram.
*/
export default function HomePage() {
  return (
    <PageShell
      backdrop="MA"
      cta={{
        href: "/contact",
        label: "Start a conversation",
        prompt: "Have a role or a project in mind?",
      }}
    >
      <section
        aria-labelledby="hero-title"
        className="grid grid-cols-1 items-center gap-block lg:grid-cols-12 lg:gap-x-12 lg:py-block"
      >
        <div className="lg:col-span-7">
          <Label parts={["Dossier", "MA-000", String(site.established)]} />
          <h1 id="hero-title" className="mt-5 type-display">
            {site.name}
          </h1>
          <div className="mt-5 flex items-center gap-4">
            <span aria-hidden="true" className="h-px w-10 bg-accent" />
            <p className="type-heading text-steel">{site.role}</p>
          </div>
          <p className="mt-8 max-w-xl type-lead text-bone">{site.tagline}</p>
          <p className="mt-4 max-w-xl type-body text-steel">{site.intro}</p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <ButtonLink href="/work">Explore my work</ButtonLink>
            <ButtonLink href="/about" variant="outline">
              About me
            </ButtonLink>
            <span
              aria-hidden="true"
              className="hidden min-w-16 flex-1 items-center gap-2 xl:flex"
            >
              <span className="size-1.5 shrink-0 bg-accent" />
              <span className="hud-fade-right h-0 flex-1 border-t border-accent" />
            </span>
          </div>
        </div>
        <IdCard focal className="lg:col-span-5" />
      </section>

      <section aria-labelledby="what-i-do">
        <SectionBar index="01" id="what-i-do" title="What I do" />
        <ul className="mt-block grid grid-cols-1 gap-5 md:grid-cols-3">
          {capabilities.slice(0, 3).map((capability, index) => (
            <li key={capability.id}>
              <Reveal delay={index * reveal.stagger} className="h-full">
                <IconTile capability={capability} />
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="selected-files">
        <SectionBar index="02" id="selected-files" title="Selected files" />
        <ul className="mt-block grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
          {featured.map((project, index) => (
            <li key={project.slug}>
              <Reveal delay={(index % 3) * reveal.stagger} className="h-full">
                <ProjectCard project={project} as="h3" sizes={CARD_SIZES} />
              </Reveal>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
