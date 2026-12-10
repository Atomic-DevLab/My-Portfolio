import Image from "next/image";
import { ViewTransition } from "react";
import { ImageFrame } from "@/components/frames/ImageFrame";
import { CodeCover, CodeWindow } from "@/components/panels/CodeWindow";
import { COVER_SHARE } from "@/lib/scenes";
import type { Project } from "@/lib/types";

/** The shared name that makes a cover travel between card and case study. */
export const coverTransition = (slug: string) => `cover-${slug}`;

/**
 * A file's cover, in a card or as a case study's hero (D26). Design work
 * shows its artwork; software shows a code window. Either way the cover
 * carries the shared transition name, so it travels from the card to the
 * file page (D24).
 */
export function FileCover({
  project,
  variant,
  sizes,
  preload = false,
}: {
  project: Project;
  variant: "card" | "hero";
  sizes: string;
  preload?: boolean;
}) {
  const name = coverTransition(project.slug);
  const { cover } = project;

  if (cover.kind === "image") {
    if (variant === "hero") {
      return (
        <ImageFrame
          image={cover.image.src}
          alt={cover.image.alt}
          sizes={sizes}
          preload={preload}
          transitionName={name}
        />
      );
    }
    // In a card the card draws the frame, so the image goes in bare. Its
    // alt is empty: the card's title already names the project.
    return (
      <div className="relative aspect-[16/10] overflow-hidden">
        <ViewTransition name={name} share={COVER_SHARE} default="none">
          <Image
            src={cover.image.src}
            alt=""
            sizes={sizes}
            placeholder="blur"
            preload={preload}
            className="block size-full object-cover"
          />
        </ViewTransition>
      </div>
    );
  }

  return (
    <ViewTransition name={name} share={COVER_SHARE} default="none">
      {variant === "hero" ? (
        <CodeWindow sample={cover.sample} />
      ) : (
        <CodeCover sample={cover.sample} className="aspect-[16/10]" />
      )}
    </ViewTransition>
  );
}
