import type { StaticImageData } from "next/image";

/**
 * What an image's place shows until the image arrives: the tiny preview
 * Next.js makes at build time, stretched smooth by the browser. Pass it as
 * `placeholder`.
 *
 * Next.js's own `placeholder="blur"` draws the same preview through an SVG
 * blur filter. The first time, the browser has to build several graphics
 * programs for that filter, and nothing else is drawn meanwhile: about
 * 17 ms, just as a scene cut swaps the pages and the camera is in flight
 * (measured 2026-12-22).
 */
export function preview(
  image: StaticImageData,
): `data:image/${string}` | "empty" {
  const { blurDataURL } = image;
  return blurDataURL?.startsWith("data:image/")
    ? (blurDataURL as `data:image/${string}`)
    : "empty";
}
