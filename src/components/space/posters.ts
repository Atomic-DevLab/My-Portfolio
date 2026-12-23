import aboutTall from "./posters/about-tall.avif";
import aboutWide from "./posters/about-wide.avif";
import contactTall from "./posters/contact-tall.avif";
import contactWide from "./posters/contact-wide.avif";
import headTall from "./posters/head-tall.avif";
import headWide from "./posters/head-wide.avif";
import homeTall from "./posters/home-tall.avif";
import homeWide from "./posters/home-wide.avif";
import lostTall from "./posters/lost-tall.avif";
import lostWide from "./posters/lost-wide.avif";
import nexusTall from "./posters/nexus-tall.avif";
import nexusWide from "./posters/nexus-wide.avif";
import projectTalosTall from "./posters/project-talos-tall.avif";
import projectTalosWide from "./posters/project-talos-wide.avif";
import slots from "./posters/slots.json";
import theDossierTall from "./posters/the-dossier-tall.avif";
import theDossierWide from "./posters/the-dossier-wide.avif";
import workTall from "./posters/work-tall.avif";
import workWide from "./posters/work-wide.avif";
import type { StationId } from "./world";

/*
  Each page's own view of the space as a small, soft picture, for wide and
  for narrow windows. scripts/space/build-posters.mjs makes them from the
  live space; pictures.ts explains the cast.
*/
export type Poster = { wide: string; tall: string };

const poster = (wide: unknown, tall: unknown) => ({ wide, tall }) as Poster;

export const posters: Record<StationId, Poster> = {
  home: poster(homeWide, homeTall),
  work: poster(workWide, workTall),
  about: poster(aboutWide, aboutTall),
  contact: poster(contactWide, contactTall),
  "project-talos": poster(projectTalosWide, projectTalosTall),
  nexus: poster(nexusWide, nexusTall),
  "the-dossier": poster(theDossierWide, theDossierTall),
  lost: poster(lostWide, lostTall),
};

/**
 * Where the page's slot was in its poster: the picture's height in slots,
 * and the slot's middle across and down (0 to 1). Written by the same script.
 */
export const posterSlots: Record<
  keyof Poster,
  Record<StationId, { size: number; x: number; y: number }>
> = slots;

/** The home page's head, sharp, with nothing behind it (HeadStill.tsx). */
export const headStill = poster(headWide, headTall);
