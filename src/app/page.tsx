import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { PageShell } from "@/components/page/PageShell";
import { PosterTitle } from "@/components/page/PosterTitle";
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
import { lineWidth, titleFit, titleLines } from "@/lib/type-fit";
import { plates } from "@/content/pages";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  description: site.description,
  path: "/",
});

/** Home shows the first three capabilities; About shows them all. */
const SHOWN_CAPABILITIES = 3;
const pad = (value: number) => String(value).padStart(2, "0");

/** The operator's real data, beside the figure. The time leads. */
const facts = [
  ["Base", site.base],
  ["Files", pad(projects.length)],
  ["Serial", `MA-000-${site.established}`],
] as const;

/** The name's lines, for the room beside each of them (poster.css). */
const nameLines = titleLines(site.name);
const nameWidths = {
  "--fit": titleFit(nameLines).toFixed(3),
  "--second": lineWidth(nameLines.at(-1) ?? "").toFixed(3),
} as CSSProperties;

/*
  The dossier's cover (D26, D38), composed like a poster (poster.css): one
  figure in the middle of the room, and the name across it from edge to
  edge. Everything else is small and stands in the corners. The figure is
  part of the live space (src/components/space); this page only keeps its
  place free (data-space-slot) and holds the still that shows until the
  space runs.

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
        <div className="hero-grid" style={nameWidths}>
          <div aria-hidden="true" data-space-slot className="hero-slot">
            <HeadStill />
          </div>
          <PosterTitle
            id="hero-title"
            text={site.name}
            align="end"
            className="hero-name"
          />
          <p className="hero-role grid gap-3 type-heading text-bone">
            <span
              aria-hidden="true"
              data-boot-signal
              className="h-0.5 w-10 bg-accent"
            />
            <span data-boot-flick style={at(2)}>
              {site.role}
            </span>
          </p>
          <div
            data-form-plane="left"
            data-space-text="words"
            className="hero-words grid gap-4"
          >
            <div data-boot-flick>
              <Label parts={plates.home.label} />
            </div>
            <p data-boot-scan className="type-lead text-bone">
              {site.tagline}
            </p>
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
          <dl
            data-form-plane="right"
            data-space-text="data"
            className="hero-facts"
          >
            <div data-boot-flick style={at(10)} className="col-span-full">
              <dt className="type-micro text-steel">
                Local time {site.timeZoneLabel}
              </dt>
              <dd className="mt-3 type-readout whitespace-nowrap text-bone">
                <LocalTime zone={false} />
              </dd>
            </div>
            {facts.map(([label, value], index) => (
              <div key={label} data-boot-flick style={at(11 + index)}>
                <dt className="type-micro text-steel">{label}</dt>
                <dd className="mt-1 type-label text-bone">{value}</dd>
              </div>
            ))}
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
