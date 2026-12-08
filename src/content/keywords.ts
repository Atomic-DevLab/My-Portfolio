import { projects } from "./projects";
import { site } from "./site";

/*
  Fictional HUD keywords (D32, the owner's request, 2026-12-08), in the
  grammar of the owner's own AKIRA and Project Talos designs: `NAME.YEAR`,
  `NAME/MK-1`, `KEY: VALUE_WITH_UNDERSCORES`, `NN//WORD`, and short
  slogans. They fill the wide screen's margins (EdgeHud).

  The system voice, so decoration only: hidden from screen readers, never
  carrying real information on their own (CLAUDE.md, Identity and content).
  Rules kept from D26: no alarms (warning, breach, override), no fake
  progress, no made-up numbers. Numbers here are real: the year, counts.
  Edit freely: these are the owner's words to choose.
*/

const snake = (text: string) => text.toUpperCase().replace(/\s+/g, "_");
const pad = (value: number) => String(value).padStart(2, "0");

/** Identity tags: a designation, in the style of `TALOS/MK-3`. */
export const designations = [
  "DOSSIER.SYS",
  "OPERATOR/MK-1",
  `DESIGNATION: ${snake(site.role)}`,
  `ORIGIN: ${snake(site.base)}_SECTOR`,
  "CLASS: DIGITAL_ARTISAN",
  "PROTOCOL: CRAFT_FIRST",
  `ARCHIVE//${pad(projects.length)}`,
  `DOSSIER.${site.established}`,
] as const;

/** Slogans, in the style of `THE SPIRIT IN THE MACHINE`. */
export const slogans = [
  "THE HUMAN IN THE INTERFACE",
  "FORM FOLLOWS SIGNAL",
  "HANDMADE // MACHINE_READY",
  "NO TEMPLATES. ONLY SYSTEMS.",
] as const;
