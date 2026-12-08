import type { StaticImageData } from "next/image";
import portraitPlaceholder from "./portrait-placeholder.jpg";

/**
 * The operator's portrait on the ID card (Home and About).
 *
 * PLACEHOLDER: an illustrated character the owner supplied as a stand-in
 * on 2026-12-08, cropped square around the face. It is someone else's
 * artwork, not the owner: replace it with the owner's own portrait before
 * production. While it stands in, its alternative text is empty, because
 * it shows no one the visitor should learn about.
 */
export const portrait: {
  image: StaticImageData;
  alt: string;
  placeholder: boolean;
} = {
  image: portraitPlaceholder,
  alt: "",
  placeholder: true,
};
