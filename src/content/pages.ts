import { about } from "./about";
import { contact } from "./contact";
import { fileNumber, projects } from "./projects";
import { site } from "./site";
import type { Project } from "@/lib/types";

/*
  Each page's title plate (D26): the label, the title, the page number and
  the lead. One source for the page itself and for its share image
  (opengraph-image.tsx), so the two never drift apart.
*/

export type Plate = {
  /** Bracket label parts: real metadata, e.g. ["Archive", "03 files"]. */
  label: readonly string[];
  title: string;
  /** The page or file number on the bone plate, e.g. "002". */
  number: string;
  lead: string;
};

const count = String(projects.length).padStart(2, "0");

export const plates = {
  /** Home has a hero, not a plate; its share image uses these. */
  home: {
    label: ["Dossier", "MA-000", String(site.established)],
    title: site.name,
    number: "000",
    lead: site.tagline,
  },
  work: {
    label: ["Archive", `${count} files`],
    title: "Work",
    number: "001",
    lead: site.workIntro,
  },
  about: {
    label: ["Operator", "Profile"],
    title: "About",
    number: "002",
    lead: about.lead,
  },
  contact: {
    label: ["Comms", site.base, site.timeZoneLabel],
    title: "Contact",
    number: "003",
    lead: contact.lead,
  },
} as const satisfies Record<string, Plate>;

/** A project file's plate. */
export function projectPlate(project: Project): Plate {
  return {
    label: [project.fileId, ...project.tags, String(project.year)],
    title: project.title,
    number: fileNumber(project.fileId),
    lead: project.summary,
  };
}
