import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/cn";
import { chamferSizes, type ChamferSize } from "./ChamferSurface";
import { chamferClipPath, insetCut } from "./geometry";

type ImageFrameProps = {
  image: StaticImageData;
  /** Describe what the image shows. Use "" only for pure decoration. */
  alt: string;
  /** How wide the image renders, e.g. "(min-width: 768px) 50vw, 100vw". */
  sizes: string;
  caption?: string;
  size?: ChamferSize;
  className?: string;
};

/**
 * A static image inside a chamfered hairline frame, with the corner dots of
 * the Subject 25 portrait frames. Static imports give Next.js the width,
 * height and a blur placeholder, so the image never shifts the layout.
 */
export function ImageFrame({
  image,
  alt,
  sizes,
  caption,
  size = "lg",
  className,
}: ImageFrameProps) {
  const cut = chamferSizes[size];
  const outer = chamferClipPath({ tl: cut, br: cut });
  const inner = chamferClipPath({ tl: insetCut(cut, 1), br: insetCut(cut, 1) });

  return (
    <figure className={cn("relative", className)}>
      <div className="relative isolate p-px">
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-line-strong"
          style={{ clipPath: outer }}
        />
        <Image
          src={image}
          alt={alt}
          sizes={sizes}
          placeholder="blur"
          className="block h-auto w-full"
          style={{ clipPath: inner }}
        />
        <span
          aria-hidden="true"
          className="absolute top-3 right-3 size-1 bg-bone"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-3 left-3 size-1 bg-bone"
        />
      </div>
      {caption && (
        <figcaption className="mt-3 type-micro text-steel">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
