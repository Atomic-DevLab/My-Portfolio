import { about } from "./about";
import { contact } from "./contact";
import { categories, fileNumber, projects } from "./projects";
import { site } from "./site";
import type { Project } from "@/lib/types";

/*
  How each page opens (PageHead.tsx): the label, the title, the page number
  and the lead. One source for the page itself, for its screens in the
  space and for its share image (opengraph-image.tsx), so they never drift
  apart.
*/

export type Plate = {
  /** Bracket label parts: real metadata, e.g. ["Archive", "03 files"]. */
  label: readonly string[];
  title: string;
  /** The page or file number over the title, e.g. "002". */
  number: string;
  lead: string;
};

const count = String(projects.length).padStart(2, "0");

export const plates = {
  /** Home opens in its own way; its share image uses these. */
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
    label: ["Comms", site.base],
    title: "Contact",
    number: "003",
    lead: contact.lead,
  },
} as const satisfies Record<string, Plate>;

/** How a project file opens. Two parts, like every page: the year and the
 *  rest are in the spec sheet right under it. */
export function projectPlate(project: Project): Plate {
  return {
    label: [project.fileId, categories[project.category]],
    title: project.title,
    number: fileNumber(project.fileId),
    lead: project.summary,
  };
}
