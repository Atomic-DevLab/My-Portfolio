import type { Metadata } from "next";
import { Reveal } from "@/components/motion/Reveal";
import { PageShell } from "@/components/page/PageShell";
import { SectionBar } from "@/components/page/SectionBar";
import { DataRows } from "@/components/panels/DataRows";
import { about } from "@/content/about";
import { plates } from "@/content/pages";
import { bootAt } from "@/lib/choreography";
import { reveal } from "@/lib/motion";
import { pageMetadata } from "@/lib/metadata";

const pad = (value: number) => String(value).padStart(2, "0");

export const metadata: Metadata = pageMetadata({
  title: plates.about.title,
  description: about.lead,
  path: "/about",
});

/*
  The operator profile (D26, D42): who they are beside their initials, then
  type alone: how they work, their tools in lines, and a dated log. What
  they do is on the home page, and is not said twice.
*/
export default function AboutPage() {
  return (
    <PageShell
      path="/about"
      plate={plates.about}
      opening={
        <>
          <p
            data-boot-scan
            style={bootAt(3)}
            className="mb-7 max-w-[43rem] type-body text-ash"
          >
            {about.intro}
          </p>
          <DataRows bootFrom={4} rows={about.facts} />
        </>
      }
      cta={{
        href: "/contact",
        label: "Start a conversation",
        prompt: "Want to work together?",
      }}
    >
      <section aria-labelledby="how-i-work">
        <SectionBar
          index="01"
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
                <h3 className="type-light text-bone">{section.heading}</h3>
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
          index="02"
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
          index="03"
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
