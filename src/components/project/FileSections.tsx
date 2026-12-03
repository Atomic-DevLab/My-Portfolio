import { ImageFrame } from "@/components/frames/ImageFrame";
import { Reveal } from "@/components/motion/Reveal";
import { TitleBar } from "@/components/frames/TitleBar";
import type { Section } from "@/lib/types";

const WIDE = "(min-width: 1440px) 1344px, calc(100vw - 2rem)";
const HALF = "(min-width: 768px) 50vw, 100vw";

/**
 * Called with a value of type `never`: if a new section kind is added to
 * the union and not handled in the switch below, this line stops the build.
 */
function unhandled(section: never): never {
  throw new Error(`Unhandled section: ${JSON.stringify(section)}`);
}

function FileSection({ section }: { section: Section }) {
  switch (section.kind) {
    case "text":
      return (
        <section className="grid gap-6 border-t border-line pt-10 xl:grid-cols-2 xl:gap-12">
          <h2 className="type-heading">{section.heading}</h2>
          <div className="max-w-prose space-y-4">
            {section.body.map((paragraph) => (
              <p key={paragraph} className="type-body">
                {paragraph}
              </p>
            ))}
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
      // The page's one signature element (D20): the Subject 25 title bar.
      return (
        <section>
          <TitleBar as="h2">{section.heading}</TitleBar>
          <ul className="mt-10 grid gap-8 md:grid-cols-2">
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
    default:
      return unhandled(section);
  }
}

/** Renders a case study's section blocks in order. */
export function FileSections({ sections }: { sections: readonly Section[] }) {
  return (
    <div className="space-y-20">
      {sections.map((section, index) => (
        <Reveal key={index}>
          <FileSection section={section} />
        </Reveal>
      ))}
    </div>
  );
}
