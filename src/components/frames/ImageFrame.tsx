import Image, { type StaticImageData } from "next/image";
import { ViewTransition } from "react";
import { cn } from "@/lib/cn";
import { COVER_SHARE } from "@/lib/scenes";
import { chamferClipPath, insetChamfer } from "./geometry";
import { Outline } from "./Outline";
import { chamfer, type ChamferSize } from "./tokens";

/** Space between the hairline frame and the image, in px. */
const GAP = 6;

type ImageFrameProps = {
  image: StaticImageData;
  /** Describe what the image shows. Use "" only for pure decoration. */
  alt: string;
  /** How wide the image renders, e.g. "(min-width: 768px) 50vw, 100vw". */
  sizes: string;
  caption?: string;
  size?: ChamferSize;
  /** Load early: use for the largest image on screen (the LCP element). */
  preload?: boolean;
  /**
   * A fixed shape such as "16 / 10": the image is cropped to fill it, so
   * covers in a grid line up whatever their original proportions.
   */
  ratio?: string;
  /**
   * Pairs this image with one on another page: when a navigation swaps
   * one for the other, the image travels between them (D24).
   */
  transitionName?: string;
  className?: string;
};

/**
 * A static image clipped to a chamfer, inside a crisp hairline frame with
 * the same cut (D26: a CSS Outline, in the server HTML). The image's own
 * cut is reduced so the gap between the two stays even along the diagonal
 * too. Static imports give Next.js the width, height and a blur
 * placeholder, so the image never shifts the layout.
 */
export function ImageFrame({
  image,
  alt,
  sizes,
  caption,
  size = "lg",
  preload = false,
  ratio,
  transitionName,
  className,
}: ImageFrameProps) {
  const cut = chamfer[size];
  const imageCut = `${insetChamfer(cut, GAP)}px`;

  const picture = (
    <Image
      src={image}
      alt={alt}
      sizes={sizes}
      placeholder="blur"
      preload={preload}
      className={ratio ? "block size-full object-cover" : "block h-auto w-full"}
      style={{
        clipPath: chamferClipPath({ tl: imageCut, br: imageCut }),
      }}
    />
  );

  return (
    <figure className={cn("relative", className)}>
      <Outline
        data-boot-frame
        cuts={{ tl: cut, br: cut }}
        style={{ padding: GAP }}
      >
        <div style={ratio ? { aspectRatio: ratio } : undefined}>
          {transitionName ? (
            // Only the image travels; each page's frame stays around it.
            // `share` names the CSS class for the trip, and
            // `default="none"` keeps it still in every other transition.
            <ViewTransition
              name={transitionName}
              share={COVER_SHARE}
              default="none"
            >
              {picture}
            </ViewTransition>
          ) : (
            picture
          )}
        </div>
      </Outline>
      {caption && (
        <figcaption className="mt-3 flex items-center gap-3 type-micro text-steel">
          <span aria-hidden="true" className="h-px w-6 shrink-0 bg-accent" />
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
