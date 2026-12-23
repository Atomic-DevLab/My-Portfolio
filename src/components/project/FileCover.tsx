import Image, { getImageProps } from "next/image";
import { ImageFrame } from "@/components/frames/ImageFrame";
import { CodeCover, CodeWindow } from "@/components/panels/CodeWindow";
import { preview } from "@/lib/image-preview";
import type { Project } from "@/lib/types";

/**
 * A file's cover. As its case study's hero (D26), design work shows its
 * artwork and software a code window. On its sheet and in the archive's
 * pane it is the file's own set in the space (`picture`), or else the same
 * cover, and it fills the box it is given.
 */
export function FileCover({
  project,
  variant,
  sizes,
  preload = false,
}: {
  project: Project;
  variant: "sheet" | "pane" | "hero";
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

  const artwork = cover.kind === "image" && cover.image.src;
  const picture =
    project.picture ?? (artwork && { cover: artwork, still: artwork });
  if (!picture)
    return cover.kind === "code" ? (
      <CodeCover sample={cover.sample} className="size-full" />
    ) : null;

  // The sheet and the pane draw the frame, so the image goes in bare. Its
  // alt is empty: the title beside it already names the project.
  const shared = {
    alt: "",
    sizes,
    src: picture.cover,
    placeholder: preview(picture.cover),
  };
  if (variant === "pane")
    return (
      <Image
        {...shared}
        alt=""
        preload={preload}
        className="block size-full object-cover"
      />
    );

  // A sheet is far wider than high on a wide screen: another picture. Its
  // set hangs at the top, over the title, so the foot is what is cut off.
  const { props: still } = getImageProps({ ...shared, src: picture.still });
  const { props: small } = getImageProps(shared);
  return (
    <picture className="contents">
      <source
        media="(width >= 64rem)"
        srcSet={still.srcSet}
        sizes={still.sizes}
      />
      <img
        {...small}
        alt=""
        className="block size-full object-cover object-top"
      />
    </picture>
  );
}
