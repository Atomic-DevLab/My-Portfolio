import type { StaticImageData } from "next/image";
import type { Language } from "./highlight";

export type ImageAsset = {
  src: StaticImageData;
  /** What the image shows, for people who cannot see it. */
  alt: string;
};

/** A short, real piece of code shown in a code window (D26). */
export type CodeSample = {
  /** The file name shown in the window's header, e.g. "geometry.ts". */
  file: string;
  language: Language;
  code: string;
  /** One line under the window: what the sample is. */
  caption: string;
};

/**
 * A file's cover: artwork for design work, a code window for software
 * (D26). Another discriminated union: `kind` decides which fields exist.
 */
export type Cover =
  { kind: "image"; image: ImageAsset } | { kind: "code"; sample: CodeSample };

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
    }
  | { kind: "code"; heading: string; sample: CodeSample }
  /** The parts something was built from, in the order they came. */
  | { kind: "steps"; heading: string; items: readonly string[] };

export type Category = "branding" | "software";

export type Project = {
  slug: string;
  /** The in-world file ID shown in labels, e.g. "MA-007". */
  fileId: string;
  title: string;
  /** What it is, in a few plain words: "Brand identity". */
  kind: string;
  /** Its object, alone: what stands for the file at a glance. */
  object?: StaticImageData;
  category: Category;
  /** Short categories shown in the bracket label, e.g. ["Gaming"]. */
  tags: readonly string[];
  year: number;
  role: string;
  /** Tools or disciplines, shown as "Focus" on the file's spec sheet. */
  tools: readonly string[];
  /** Overrides the accent color on this project's page (D2). */
  accent?: string;
  summary: string;
  cover: Cover;
  sections: readonly Section[];
  links?: readonly { label: string; href: string }[];
};
