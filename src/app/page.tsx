import type { Metadata } from "next";
import { Reveal } from "@/components/motion/Reveal";
import { SliceText } from "@/components/motion/SliceText";
import { PageShell } from "@/components/page/PageShell";
import { SectionBar } from "@/components/page/SectionBar";
import { IconTile } from "@/components/panels/IconTile";
import { StationCard } from "@/components/panels/StationCard";
import { ProjectCard } from "@/components/project/ProjectCard";
import { Track } from "@/components/frames/Marks";
import { ButtonLink } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { capabilities } from "@/content/capabilities";
import { featured } from "@/content/projects";
import { site } from "@/content/site";
import { bootAt as at } from "@/lib/choreography";
import { reveal } from "@/lib/motion";
import { plates } from "@/content/pages";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  description: site.description,
  path: "/",
});

/** Home shows the first three capabilities; About shows them all. */
const SHOWN_CAPABILITIES = 3;
const pad = (value: number) => String(value).padStart(2, "0");

const CARD_SIZES = "(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw";

/*
  The dossier's cover (D26). Its hero follows the КИБЕРСИСТЕМ home page
  and the T-012 HUD composition: the name and pitch on the left, the
  operator's card on the right as the page's one focal element (and its
  one glow), over the backdrop's outlined monogram. Since D35 the card
  holds the Station Point: the Talos mark as a 3D anamorphic sculpture.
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
        <div data-form-plane="left" className="lg:col-span-7">
          <div data-boot-flick>
            <Label parts={plates.home.label} />
          </div>
          <SliceText
            id="hero-title"
            text={site.name}
            className="mt-5 type-display"
          />
          <div
            data-boot-flick
            style={at(2)}
            className="mt-5 flex items-center gap-4"
          >
            <span
              aria-hidden="true"
              data-boot-signal
              className="h-px w-10 bg-accent"
            />
            <p className="type-heading text-steel">{site.role}</p>
          </div>
          <p data-boot-scan className="mt-8 max-w-xl type-lead text-bone">
            {site.tagline}
          </p>
          <p
            data-boot-scan
            style={at(1)}
            className="mt-4 max-w-xl type-body text-steel"
          >
            {site.intro}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <ButtonLink href="/work" index="01" data-boot-signal style={at(2)}>
              Explore my work
            </ButtonLink>
            <ButtonLink
              href="/about"
              index="02"
              variant="outline"
              data-boot-flick
              style={at(9)}
            >
              About me
            </ButtonLink>
            <span data-boot-flick style={at(10)} className="hidden xl:inline">
              <Track />
            </span>
          </div>
        </div>
        <div data-form-plane="right" className="lg:col-span-5">
          <StationCard />
        </div>
      </section>

      <section aria-labelledby="what-i-do">
        <SectionBar
          index="01"
          id="what-i-do"
          title="What I do"
          tag={`${pad(SHOWN_CAPABILITIES)}//CAPABILITIES`}
        />
        <ul className="mt-block grid grid-cols-1 gap-5 md:grid-cols-3">
          {capabilities
            .slice(0, SHOWN_CAPABILITIES)
            .map((capability, index) => (
              <li key={capability.id}>
                <Reveal delay={index * reveal.stagger} className="h-full">
                  <IconTile capability={capability} />
                </Reveal>
              </li>
            ))}
        </ul>
      </section>

      <section aria-labelledby="selected-files">
        <SectionBar
          index="02"
          id="selected-files"
          title="Selected files"
          tag={`${pad(featured.length)}//FILES`}
        />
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
