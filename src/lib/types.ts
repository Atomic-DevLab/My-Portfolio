import type { StaticImageData } from "next/image";

export type ImageAsset = {
  src: StaticImageData;
  /** What the image shows, for people who cannot see it. */
  alt: string;
};

/**
 * One block of a case study. A discriminated union: the `kind` field tells
 * TypeScript which other fields exist, and the renderer's switch must
 * handle every kind or the build fails. Add a kind only when a real
 * project needs it (docs/PLAN.md section 4.3).
 */
export type Section =
  | { kind: "text"; heading: string; body: readonly string[] }
  | { kind: "image"; image: ImageAsset; caption?: string }
  | {
      kind: "gallery";
      heading: string;
      images: readonly ImageAsset[];
    };

export type Category = "branding" | "software";

export type Project = {
  slug: string;
  /** The in-world file ID shown in labels, e.g. "MA-007". */
  fileId: string;
  title: string;
  category: Category;
  /** Short categories shown in the bracket label, e.g. ["Gaming"]. */
  tags: readonly string[];
  year: number;
  role: string;
  tools: readonly string[];
  /** Overrides the accent color on this project's page (D2). */
  accent?: string;
  summary: string;
  cover: ImageAsset;
  sections: readonly Section[];
  links?: readonly { label: string; href: string }[];
  /** True while the copy is placeholder text, so none ships by accident. */
  placeholder?: boolean;
};
