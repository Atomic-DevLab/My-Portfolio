import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/content/site";

/*
  What the share images (card.tsx) and the icons (mark.tsx) are drawn
  with. All of it is read at build time: Next.js renders both ahead.

  Satori, which turns them into pictures, reads TTF fonts, not the site's
  woff2. The site's own typeface comes from scripts/type/build.mjs in both
  formats; Chakra Petch is under the SIL Open Font License (./fonts).
*/

const root = join(process.cwd(), "src", "app");
const font = (file: string) => readFile(join(root, "_og", "fonts", file));

const [heavy, light, words, css] = await Promise.all([
  font("Dossier-Heavy.ttf"),
  font("Dossier-Light.ttf"),
  font("ChakraPetch-Regular.ttf"),
  readFile(join(root, "globals.css"), "utf8"),
]);

export const fonts = [
  { name: "Dossier", data: heavy, weight: 900, style: "normal" },
  { name: "Dossier", data: light, weight: 300, style: "normal" },
  { name: "Chakra Petch", data: words, weight: 400, style: "normal" },
] as const;

/** A colour from the tokens in globals.css, so pictures never drift. */
function token(name: string) {
  const match = new RegExp(`--color-${name}:\\s*([^;]+);`).exec(css);
  if (!match) throw new Error(`--color-${name} not found in globals.css`);
  return match[1].trim();
}

export const color = {
  void: token("void"),
  bone: token("bone"),
  steel: token("steel"),
};

export const initials = site.name
  .split(" ")
  .map((word) => word[0])
  .join("");

/**
 * A page's set of screens in the space, as a data address, or the Work
 * page's for a file that has none yet (scripts/space/build-posters.mjs,
 * part "share").
 */
export async function backdrop(name: string) {
  const picture = (file: string) =>
    readFile(join(root, "_og", "space", `${file}.jpg`));
  const data = await picture(name).catch(() => picture("work"));
  return `data:image/jpeg;base64,${data.toString("base64")}`;
}
