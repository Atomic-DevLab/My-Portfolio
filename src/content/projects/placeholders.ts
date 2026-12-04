import type { Project } from "@/lib/types";
import cover from "./placeholder-cover.jpg";

// PLACEHOLDER: five brand identity projects waiting for the owner's
// content. Each becomes its own folder (like nexus/ and talos/) when the
// real names, images and copy arrive.
export const placeholders: Project[] = [2, 3, 4, 5, 6].map((number) => ({
  slug: `brand-project-0${number}`,
  fileId: `MA-00${number}`,
  title: `Brand project 0${number}`,
  category: "branding",
  tags: ["Branding"],
  year: 2026,
  role: "PLACEHOLDER: role",
  tools: ["PLACEHOLDER: tools"],
  summary:
    "PLACEHOLDER: one or two sentences on the brand and what its identity had to do.",
  cover: {
    src: cover,
    alt: "Placeholder image: an empty frame waiting for this project's artwork",
  },
  sections: [
    {
      kind: "text",
      heading: "The brief",
      body: ["PLACEHOLDER: the problem the identity solves, and for whom."],
    },
    {
      kind: "text",
      heading: "The result",
      body: ["PLACEHOLDER: what the identity achieved."],
    },
  ],
  placeholder: true,
}));
