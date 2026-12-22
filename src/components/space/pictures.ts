import akira from "./assets/akira.avif";
import dossier from "./assets/dossier.avif";
import shape from "./assets/head-shape.avif";
import shapeSmall from "./assets/head-shape-small.avif";
import skin from "./assets/head-skin.avif";
import skinSmall from "./assets/head-skin-small.avif";
import views from "./assets/views.avif";
import type { PictureId } from "./world";

/*
  The addresses of the owner's artwork in the space. scripts/space/
  build-assets.mjs makes the files from the originals. next.config.ts has
  the bundler load .avif files as plain addresses (they need no resizing),
  while TypeScript still takes every image import for Next.js's image
  object, hence the cast.
*/
const address = (file: unknown) => file as string;

export const pictures: Record<PictureId, string> = {
  views: address(views),
  dossier: address(dossier),
  akira: address(akira),
};

/** The 3D head (scripts/space/build-model.mjs): its shape, and its two maps
 *  for large and for small screens. */
export const figure = {
  shape: new URL("./assets/head.bin", import.meta.url).href,
  maps: [address(shape), address(skin)],
  mapsSmall: [address(shapeSmall), address(skinSmall)],
};
