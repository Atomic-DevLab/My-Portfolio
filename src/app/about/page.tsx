import type { Metadata } from "next";
import { Reveal } from "@/components/motion/Reveal";
import { PageShell } from "@/components/page/PageShell";
import { IndexRow } from "@/components/page/IndexRow";
import { SectionBar } from "@/components/page/SectionBar";
import { DataRows } from "@/components/panels/DataRows";
import { IdCard } from "@/components/panels/IdCard";
import { Panel } from "@/components/panels/Panel";
import { about } from "@/content/about";
import { capabilities } from "@/content/capabilities";
import { getProject } from "@/content/projects";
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
  The operator profile (D26, D38): the ID card beside the introduction,
  then type alone on the space: the capabilities as an index, how the
  operator works in two open columns, the tools in lines, and a dated log.
*/
export default function AboutPage() {
  return (
    <PageShell
      path="/about"
      plate={plates.about}
      cta={{
        href: "/contact",
        label: "Start a conversation",
        prompt: "Want to work together?",
      }}
    >
      <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-12">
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
        <ul className="index-list mt-stack">
          {capabilities.map((capability) => (
            <li key={capability.id}>
              <Reveal>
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

      <section aria-labelledby="how-i-work">
        <SectionBar
          index="02"
          id="how-i-work"
          title="How I work"
          tag={`${pad(about.sections.length)}//PROTOCOLS`}
        />
        <div className="section-body mt-stack grid grid-cols-1 gap-x-12 gap-y-14 md:grid-cols-2">
          {about.sections.map((section, index) => (
            <Reveal
              key={section.heading}
              delay={(index % 2) * reveal.stagger}
              className="h-full"
            >
              <div className="open-panel h-full">
                <h3 className="type-heading text-bone">{section.heading}</h3>
                <div className="mt-5 space-y-4">
                  {section.body.map((paragraph) => (
                    <p key={paragraph} className="type-body text-ash">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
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
        <div className="tool-list section-body mt-stack">
          {about.tools.map((group, index) => (
            <Reveal key={group.group} delay={index * reveal.stagger}>
              <div className="tool-row">
                <h3 className="type-label text-steel">{group.group}</h3>
                <ul className="tool-items">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section aria-labelledby="log">
        <SectionBar
          index="04"
          id="log"
          title="Log"
          tag={`${pad(about.log.length)}//ENTRIES`}
        />
        <Reveal>
          <ol className="section-body mt-stack grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
            {about.log.map((entry, index) => (
              <li key={`${entry.when}-${index}`} className="open-panel">
                <p className="log-when text-bone">{entry.when}</p>
                <p className="mt-4 type-body text-ash">{entry.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>
    </PageShell>
  );
}
