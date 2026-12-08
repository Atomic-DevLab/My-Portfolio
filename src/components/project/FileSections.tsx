import { ImageFrame } from "@/components/frames/ImageFrame";
import { Reveal } from "@/components/motion/Reveal";
import { SectionBar } from "@/components/page/SectionBar";
import { CodeWindow } from "@/components/panels/CodeWindow";
import { Panel } from "@/components/panels/Panel";
import type { Section } from "@/lib/types";

const pad = (value: number) => String(value).padStart(2, "0");

const WIDE = "(min-width: 1440px) 1344px, calc(100vw - 2rem)";
const HALF = "(min-width: 768px) 50vw, 100vw";

/**
 * Called with a value of type `never`: if a new section kind is added to
 * the union and not handled in the switch below, this line stops the build.
 */
function unhandled(section: never): never {
  throw new Error(`Unhandled section: ${JSON.stringify(section)}`);
}

function FileSection({ section, index }: { section: Section; index: string }) {
  switch (section.kind) {
    case "text":
      return (
        <section>
          <SectionBar
            index={index}
            title={section.heading}
            tag={`${pad(section.body.length)}//BLOCKS`}
          />
          <div className="mt-block lg:grid lg:grid-cols-12">
            <Panel corner="triangle" className="lg:col-span-8 lg:col-start-3">
              <div className="max-w-prose space-y-4">
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="type-body text-bone">
                    {paragraph}
                  </p>
                ))}
              </div>
            </Panel>
          </div>
        </section>
      );
    case "image":
      return (
        <ImageFrame
          image={section.image.src}
          alt={section.image.alt}
          caption={section.caption}
          sizes={WIDE}
        />
      );
    case "gallery":
      return (
        <section>
          <SectionBar
            index={index}
            title={section.heading}
            tag={`${pad(section.images.length)}//FRAMES`}
          />
          <ul className="mt-block grid grid-cols-1 gap-8 md:grid-cols-2">
            {section.images.map((image) => {
              // Very wide pieces, such as a banner, span both columns.
              const wide = image.src.width / image.src.height > 2;
              return (
                <li key={image.alt} className={wide ? "md:col-span-2" : ""}>
                  <ImageFrame
                    image={image.src}
                    alt={image.alt}
                    sizes={wide ? WIDE : HALF}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      );
    case "code":
      return (
        <section>
          <SectionBar
            index={index}
            title={section.heading}
            tag={`SRC: ${section.sample.file.toUpperCase()}`}
          />
          <div className="mt-block lg:grid lg:grid-cols-12">
            <CodeWindow
              sample={section.sample}
              className="lg:col-span-10 lg:col-start-3"
            />
          </div>
        </section>
      );
    default:
      return unhandled(section);
  }
}

/**
 * Renders a case study's section blocks in order, numbered 01, 02… under
 * section bars (D26). Images without a heading take no number.
 */
export function FileSections({ sections }: { sections: readonly Section[] }) {
  // Each section's number: how many headed sections come up to it.
  const number = (index: number) =>
    String(
      sections.slice(0, index + 1).filter((section) => section.kind !== "image")
        .length,
    ).padStart(2, "0");

  return (
    <div className="space-y-section">
      {sections.map((section, index) => (
        <Reveal key={index}>
          <FileSection section={section} index={number(index)} />
        </Reveal>
      ))}
    </div>
  );
}
