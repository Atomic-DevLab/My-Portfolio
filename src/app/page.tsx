import type { Metadata } from "next";
import { Reveal } from "@/components/motion/Reveal";
import { PageShell } from "@/components/page/PageShell";
import { PosterTitle, TitleRule } from "@/components/page/PosterTitle";
import { IndexRow } from "@/components/page/IndexRow";
import { SectionBar } from "@/components/page/SectionBar";
import { LocalTime } from "@/components/hud/LocalTime";
import { HeadStill } from "@/components/space/HeadStill";
import { FileStack } from "@/components/project/FileSheet";
import { ButtonLink } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { capabilities } from "@/content/capabilities";
import { featured, getProject, projects } from "@/content/projects";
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

/*
  The dossier's cover (D26, D39), composed like a film's title (poster.css).
  One figure in the middle of the room; across it, from margin to margin,
  the name in one line, on a hairline; and under that the credits in
  columns. The rest is small and stands in the corners, and two lines point
  at the figure with the operator's real data. The figure is part of the
  live space (src/components/space); this page only keeps its place free
  (data-space-slot) and holds the still that shows until the space runs.

  The HTML is in reading order: who this is, what they do, what they want
  to say, where to go. The grid places it.
*/
export default function HomePage() {
  return (
    <PageShell
      path="/"
      cta={{
        href: "/contact",
        label: "Start a conversation",
        prompt: "Have a role or a project in mind?",
      }}
    >
      <section aria-labelledby="hero-title" className="hero">
        <div className="hero-grid">
          <div aria-hidden="true" data-space-slot className="hero-slot">
            <HeadStill />
          </div>
          <div
            aria-hidden="true"
            data-space-text="data"
            className="hero-band"
          />
          <PosterTitle id="hero-title" text={site.name} className="hero-name" />
          <TitleRule className="hero-rule" />
          <p
            data-boot-flick
            style={at(2)}
            className="hero-role type-light text-bone"
          >
            {site.role}
          </p>
          <p
            data-boot-scan
            style={at(1)}
            className="hero-lead type-lead text-bone"
          >
            {site.tagline}
          </p>
          <div
            data-form-plane="left"
            data-space-text="words"
            className="hero-words grid gap-4"
          >
            <div data-boot-flick>
              <Label parts={plates.home.label} />
            </div>
            <p data-boot-scan style={at(1)} className="type-body text-ash">
              {site.intro}
            </p>
          </div>
          <div className="hero-actions">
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
          </div>
          <dl className="hero-facts max-lg:soft-dark max-lg:[--fade-x:var(--spacing-gutter)]">
            <div
              data-form-plane="right"
              className="hero-time lg:soft-dark lg:[--fade-x:var(--spacing-gutter)] lg:[--fade-y:2.5rem]"
            >
              <dt data-boot-flick style={at(11)} className="type-micro">
                Local time {site.timeZoneLabel}
              </dt>
              <dd
                data-boot-flick
                style={at(10)}
                className="type-readout whitespace-nowrap text-bone"
              >
                <LocalTime zone={false} />
              </dd>
            </div>
            <div
              data-boot-flick
              style={at(12)}
              className="hero-call lg:soft-dark"
            >
              <dt>Base</dt>
              <dd className="text-bone">{site.base}</dd>
            </div>
            <div
              data-boot-flick
              style={at(13)}
              className="hero-call lg:soft-dark"
            >
              <dt>Files</dt>
              <dd className="text-bone">{pad(projects.length)}</dd>
            </div>
          </dl>
        </div>
      </section>

      <div data-space-text="sections" className="space-y-section">
        <section aria-labelledby="what-i-do">
          <SectionBar
            index="01"
            id="what-i-do"
            title="What I do"
            tag={`${pad(SHOWN_CAPABILITIES)}//CAPABILITIES`}
          />
          <ul className="index-list mt-stack">
            {capabilities
              .slice(0, SHOWN_CAPABILITIES)
              .map((capability, index) => (
                <li key={capability.id}>
                  <Reveal delay={index * reveal.stagger}>
                    <IndexRow
                      href={`/work/${capability.file}`}
                      number={capability.id}
                      title={capability.title}
                      as="h3"
                      more={`See ${getProject(capability.file)?.title}`}
                    >
                      {capability.body}
                    </IndexRow>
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
          <div className="mt-stack">
            <FileStack projects={featured} as="h3" />
          </div>
        </section>
      </div>
    </PageShell>
  );
}
