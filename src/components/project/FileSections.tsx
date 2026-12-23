import { ImageFrame } from "@/components/frames/ImageFrame";
import { Reveal } from "@/components/motion/Reveal";
import { SectionBar } from "@/components/page/SectionBar";
import { CodeWindow } from "@/components/panels/CodeWindow";
import { cn } from "@/lib/cn";
import type { ImageAsset, Section } from "@/lib/types";

const pad = (value: number) => String(value).padStart(2, "0");

const WIDE =
  "(min-width: 1760px) 77vw, (min-width: 1440px) 1344px, calc(100vw - 2rem)";
const HALF = "(min-width: 768px) 50vw, 100vw";

/** Very wide pieces, such as a banner. */
const isWide = ({ src }: ImageAsset) => src.width / src.height > 2;

/**
 * Which images of a gallery take a whole row: the very wide ones, and one
 * that has no partner to stand beside, so no row is left half empty.
 */
function wholeRows(images: readonly ImageAsset[]) {
  const rows: boolean[] = [];
  while (rows.length < images.length) {
    const [first, second] = images.slice(rows.length);
    const pair = second && !isWide(first) && !isWide(second);
    rows.push(...(pair ? [false, false] : [true]));
  }
  return rows;
}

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
        <section className="file-words">
          <SectionBar index={index} title={section.heading} />
          <Reveal className="section-body mt-stack xl:mt-0">
            <div className="max-w-prose space-y-5">
              {section.body.map((paragraph, at) => (
                <p
                  key={paragraph}
                  className={cn("type-lead", at ? "text-ash" : "text-bone")}
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </Reveal>
        </section>
      );
    case "image":
      return (
        <Reveal>
          <ImageFrame
            image={section.image.src}
            alt={section.image.alt}
            caption={section.caption}
            sizes={WIDE}
          />
        </Reveal>
      );
    case "gallery": {
      const whole = wholeRows(section.images);
      return (
        <section>
          <SectionBar
            index={index}
            title={section.heading}
            tag={`${pad(section.images.length)}//FRAMES`}
          />
          <ul className="mt-stack grid grid-cols-1 gap-8 md:grid-cols-2">
            {section.images.map((image, at) => (
              <li key={image.alt} className={cn(whole[at] && "md:col-span-2")}>
                <Reveal>
                  <ImageFrame
                    image={image.src}
                    alt={image.alt}
                    sizes={whole[at] ? WIDE : HALF}
                  />
                </Reveal>
              </li>
            ))}
          </ul>
        </section>
      );
    }
    case "code":
      return (
        <section>
          <SectionBar
            index={index}
            title={section.heading}
            tag={`SRC: ${section.sample.file.toUpperCase()}`}
          />
          <Reveal className="section-body mt-stack">
            <CodeWindow sample={section.sample} />
          </Reveal>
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
        <FileSection key={index} section={section} index={number(index)} />
      ))}
    </div>
  );
}
