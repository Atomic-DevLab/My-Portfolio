import aboutSolid from "./posters/about-solid.avif";
import aboutTall from "./posters/about-tall.avif";
import aboutWide from "./posters/about-wide.avif";
import contactSolid from "./posters/contact-solid.avif";
import contactTall from "./posters/contact-tall.avif";
import contactWide from "./posters/contact-wide.avif";
import headTall from "./posters/head-tall.avif";
import headWide from "./posters/head-wide.avif";
import homeTall from "./posters/home-tall.avif";
import homeWide from "./posters/home-wide.avif";
import lostTall from "./posters/lost-tall.avif";
import lostWide from "./posters/lost-wide.avif";
import nexusSolid from "./posters/nexus-solid.avif";
import nexusTall from "./posters/nexus-tall.avif";
import nexusWide from "./posters/nexus-wide.avif";
import projectTalosSolid from "./posters/project-talos-solid.avif";
import projectTalosTall from "./posters/project-talos-tall.avif";
import projectTalosWide from "./posters/project-talos-wide.avif";
import slots from "./posters/slots.json";
import theDossierSolid from "./posters/the-dossier-solid.avif";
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

/** Each page's solid thing, sharp, with nothing behind it (SolidStill.tsx). */
export const solids: Partial<Record<StationId, Poster>> = {
  home: poster(headWide, headTall),
  about: poster(aboutSolid, aboutSolid),
  contact: poster(contactSolid, contactSolid),
  "project-talos": poster(projectTalosSolid, projectTalosSolid),
  nexus: poster(nexusSolid, nexusSolid),
  "the-dossier": poster(theDossierSolid, theDossierSolid),
};
