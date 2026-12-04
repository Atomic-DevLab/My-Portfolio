import type { Project } from "@/lib/types";
import akira from "./akira.jpg";
import banner from "./banner.jpg";
import subject25 from "./subject-25.jpg";

// The images are the owner's own Talos work (D1). The copy is PLACEHOLDER
// until the owner writes the brief, process and result.
export const talos: Project = {
  slug: "project-talos",
  fileId: "MA-001",
  title: "Project Talos",
  category: "branding",
  tags: ["Branding", "Gaming"],
  year: 2026,
  role: "PLACEHOLDER: role",
  tools: ["PLACEHOLDER: tools"],
  summary:
    "PLACEHOLDER: one or two sentences on what Project Talos is and what the identity had to do.",
  cover: {
    src: subject25,
    alt: "Subject 25 dossier: a cyborg samurai with glowing red seams in a central chamfered frame, surrounded by white hairline panels with dated log entries and thumbnails",
  },
  sections: [
    {
      kind: "text",
      heading: "The brief",
      body: ["PLACEHOLDER: the problem the identity solves, and for whom."],
    },
    {
      kind: "gallery",
      heading: "Selected pieces",
      images: [
        {
          src: banner,
          alt: "Project Talos banner: a shattered white inverted triangle between an asset profile and the line “The loudest system override is the one they never hear”, white on black",
        },
        {
          src: akira,
          alt: "AKIRA poster: an ink-drawn samurai against a red sun beside the word AKIRA in huge red extended type, on a light grey grid with small labels",
        },
      ],
    },
    {
      kind: "text",
      heading: "The result",
      body: ["PLACEHOLDER: what the identity achieved."],
    },
  ],
  placeholder: true,
};
