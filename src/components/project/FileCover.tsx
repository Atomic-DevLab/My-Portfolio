import Image from "next/image";
import { ImageFrame } from "@/components/frames/ImageFrame";
import { CodeCover, CodeWindow } from "@/components/panels/CodeWindow";
import { preview } from "@/lib/image-preview";
import type { Project } from "@/lib/types";

/**
 * A file's cover. As its case study's hero (D26), design work shows its
 * artwork and software a code window. On its sheet and in the archive it is
 * the file's own set in the space (`picture`), or else the same cover,
 * and it fills the box it is given.
 */
export function FileCover({
  project,
  variant,
  sizes,
  preload = false,
}: {
  project: Project;
  variant: "sheet" | "hero";
  sizes: string;
  preload?: boolean;
}) {
  const { cover } = project;

  if (variant === "hero")
    return cover.kind === "image" ? (
      <ImageFrame
        image={cover.image.src}
        alt={cover.image.alt}
        sizes={sizes}
        preload={preload}
      />
    ) : (
      <CodeWindow sample={cover.sample} />
    );

  const picture =
    project.picture ?? (cover.kind === "image" ? cover.image.src : null);
  if (!picture && cover.kind === "code")
    return <CodeCover sample={cover.sample} className="size-full" />;
  // The sheet draws the frame, so the image goes in bare. Its alt is empty:
  // the title in front of it already names the project.
  return (
    picture && (
      <Image
        src={picture}
        alt=""
        sizes={sizes}
        placeholder={preview(picture)}
        preload={preload}
        className="block size-full object-cover"
      />
    )
  );
}
