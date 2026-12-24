import type { ReactNode } from "react";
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

/**
 * A section in two halves, like the stage above it (poster.css `.file-row`):
 * its title on the left, what it says on the right.
 */
function Row({
  index,
  title,
  children,
}: {
  index: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="file-row">
      <SectionBar stacked index={index} title={title} />
      <Reveal>{children}</Reveal>
    </section>
  );
}

function FileSection({ section, index }: { section: Section; index: string }) {
  switch (section.kind) {
    case "text":
      return (
        <Row index={index} title={section.heading}>
          <div className="space-y-6">
            {section.body.map((paragraph, at) => (
              <p
                key={paragraph}
                className={at ? "type-lead text-ash" : "type-intro text-bone"}
              >
                {paragraph}
              </p>
            ))}
          </div>
        </Row>
      );
    case "steps":
      return (
        <Row index={index} title={section.heading}>
          <ol className="file-steps">
            {section.items.map((item, at) => (
              <li key={item}>
                <span aria-hidden="true" className="type-micro text-steel">
                  {pad(at + 1)}
                </span>
                <span className="type-lead text-bone">{item}</span>
              </li>
            ))}
          </ol>
        </Row>
      );
    case "code":
      return (
        <Row index={index} title={section.heading}>
          <CodeWindow sample={section.sample} />
        </Row>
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
          <SectionBar stacked index={index} title={section.heading} />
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
