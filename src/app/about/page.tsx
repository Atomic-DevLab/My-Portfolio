import type { Metadata } from "next";
import { Reveal } from "@/components/motion/Reveal";
import { PageShell } from "@/components/page/PageShell";
import { SectionBar } from "@/components/page/SectionBar";
import { DataRows } from "@/components/panels/DataRows";
import { IconTile } from "@/components/panels/IconTile";
import { IdCard } from "@/components/panels/IdCard";
import { Panel } from "@/components/panels/Panel";
import { Tag } from "@/components/ui/Tag";
import { about } from "@/content/about";
import { capabilities } from "@/content/capabilities";
import { reveal } from "@/lib/motion";
import { plates } from "@/content/pages";
import { pageMetadata } from "@/lib/metadata";

const pad = (value: number) => String(value).padStart(2, "0");

export const metadata: Metadata = pageMetadata({
  title: plates.about.title,
  description: about.lead,
  path: "/about",
});

/*
  The operator profile (D26): the ID card beside the introduction, then
  capabilities as T-012 icon tiles, the four sections as text boxes, the
  tools, and a dated log in the style of the Subject 25 dossier.
*/
export default function AboutPage() {
  return (
    <PageShell
      backdrop="Profile"
      plate={plates.about}
      cta={{
        href: "/contact",
        label: "Start a conversation",
        prompt: "Want to work together?",
      }}
    >
      <div className="grid grid-cols-1 items-start gap-block lg:grid-cols-12">
        <div data-form-plane="left" className="lg:col-span-5">
          <IdCard />
        </div>
        <div data-form-plane="right" className="lg:col-span-7">
          <Panel data-boot-frame corner="triangle" tick="right">
            <p data-boot-scan className="type-lead text-bone">
              {about.intro}
            </p>
            <DataRows bootFrom={3} className="mt-8" rows={about.facts} />
          </Panel>
        </div>
      </div>

      <section aria-labelledby="capabilities">
        <SectionBar
          index="01"
          id="capabilities"
          title="Capabilities"
          tag={`${pad(capabilities.length)}//MODULES`}
        />
        <ul className="mt-block grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {capabilities.map((capability, index) => (
            <li key={capability.id}>
              <Reveal delay={(index % 4) * reveal.stagger} className="h-full">
                <IconTile capability={capability} />
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-i-work">
        <SectionBar
          index="02"
          id="how-i-work"
          title="How I work"
          tag={`${pad(about.sections.length)}//PROTOCOLS`}
        />
        <div className="mt-block grid grid-cols-1 gap-5 md:grid-cols-2">
          {about.sections.map((section, index) => (
            <Reveal key={section.heading} className="h-full">
              <Panel
                corner={index % 2 === 0 ? "triangle" : "dots"}
                className="h-full"
              >
                <h3 className="type-subheading text-bone">{section.heading}</h3>
                <div className="mt-4 space-y-4">
                  {section.body.map((paragraph) => (
                    <p key={paragraph} className="type-body text-steel">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </Panel>
            </Reveal>
          ))}
        </div>
      </section>

      <section aria-labelledby="tools">
        <SectionBar
          index="03"
          id="tools"
          title="Tools"
          tag={`${pad(about.tools.reduce((sum, group) => sum + group.items.length, 0))}//LOADOUT`}
        />
        <Reveal>
          <div className="mt-block grid grid-cols-1 gap-5 md:grid-cols-3">
            {about.tools.map((group) => (
              <Panel
                key={group.group}
                tone="line"
                cuts={{ tr: 12 }}
                tab={`■ ${group.group}`}
              >
                <h3 className="sr-only">{group.group}</h3>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li key={item}>
                      <Tag>{item}</Tag>
                    </li>
                  ))}
                </ul>
              </Panel>
            ))}
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="log">
        <SectionBar
          index="04"
          id="log"
          title="Log"
          tag={`${pad(about.log.length)}//ENTRIES`}
        />
        <Reveal>
          <ol className="mt-block grid gap-px border-y border-line md:grid-cols-4 md:border-y-0 md:border-l">
            {about.log.map((entry, index) => (
              <li
                key={`${entry.when}-${index}`}
                className="relative border-line py-5 not-last:border-b md:border-r md:px-6 md:py-0 md:not-last:border-b-0"
              >
                <span
                  aria-hidden="true"
                  className="mb-3 flex items-center gap-2 type-micro text-steel"
                >
                  <span className="size-1.5 bg-accent" />
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="type-label text-accent-bright">{entry.when}</p>
                <p className="mt-2 type-body text-bone">{entry.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>
    </PageShell>
  );
}
