import type { Project } from "@/lib/types";
import akira from "./akira.jpg";
import banner from "./banner.jpg";
import subject25 from "./subject-25.jpg";
import object from "./object.webp";

// The images are the owner's own Talos work (D1). The copy was written from
// the pieces themselves (D26); the owner corrects any fact it gets wrong.
export const talos: Project = {
  slug: "project-talos",
  fileId: "MA-001",
  title: "Project Talos",
  kind: "Brand identity",
  object,
  category: "branding",
  tags: ["Branding", "Gaming"],
  year: 2026,
  role: "Brand designer, personal project",
  tools: ["Identity design", "Typography", "Layout systems", "Poster design"],
  summary:
    "A cyberpunk identity for a fictional covert program: a shattered mark, a classified dossier on its test subject, and a poster in the same visual language.",
  cover: {
    kind: "image",
    image: {
      src: subject25,
      alt: "Subject 25 dossier: a cyborg samurai with glowing red seams in a central chamfered frame, surrounded by white hairline panels with dated log entries and thumbnails",
    },
  },
  sections: [
    {
      kind: "text",
      heading: "The brief",
      body: [
        "Project Talos is a fictional covert program, documented from the inside. Its identity had to carry a whole world: the emblem, the banner it flies, and the file it keeps on its test subject.",
      ],
    },
    {
      kind: "gallery",
      heading: "Selected pieces",
      images: [
        {
          src: subject25,
          alt: "Subject 25 dossier: a cyborg samurai with glowing red seams in a central chamfered frame, surrounded by white hairline panels with dated log entries and thumbnails",
        },
        {
          src: akira,
          alt: "AKIRA poster: an ink-drawn samurai against a red sun beside the word AKIRA in huge red extended type, on a light grey grid with small labels",
        },
        {
          src: banner,
          alt: "Project Talos banner: a shattered white inverted triangle between an asset profile and the line “The loudest system override is the one they never hear”, white on black",
        },
      ],
    },
    {
      kind: "text",
      heading: "The approach",
      body: [
        "Every piece is built from the same parts: white hairlines on black, panels with 45-degree cuts, a single red signal, and a system voice that reads like interface text: “TALOS PROTOCOL: ENGAGED”.",
        "The Subject 25 dossier sets the format. A portrait sits in a central chamfered frame, and connector lines lead out to dated log entries, thumbnails and warning glyphs.",
      ],
    },
    {
      kind: "text",
      heading: "The result",
      body: [
        "Three pieces that read as one world: the dossier, the banner, and a poster study in the same language. That language now runs this site too. Its frames, labels and red signal come from these pieces.",
      ],
    },
  ],
};
