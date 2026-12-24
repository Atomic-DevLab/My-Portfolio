import { readdir, readFile } from "node:fs/promises";
import { join, parse } from "node:path";
import { site } from "@/content/site";

/*
  What the share images (card.tsx) and the icons (mark.tsx) are drawn
  with. All of it is read here, once, when the module loads, never while a
  picture is drawn: a file read there would make Next.js draw that picture
  again for every request, instead of once at build time.

  Satori, which turns them into pictures, reads neither the site's woff2 nor
  a variable font, so a plain Medium cut of both typefaces lies next to this
  file for the small words (scripts/type/build.mjs). The big ones are drawn
  (lettering.tsx).
*/

const root = join(process.cwd(), "src", "app");

const [labels, sentences, css] = await Promise.all([
  readFile(join(root, "_og", "fonts", "Orbitron-Medium.ttf")),
  readFile(join(root, "_og", "fonts", "Jura-Medium.ttf")),
  readFile(join(root, "globals.css"), "utf8"),
]);

export const fonts = [
  { name: "Orbitron", data: labels, weight: 500, style: "normal" } as const,
  { name: "Jura", data: sentences, weight: 500, style: "normal" } as const,
];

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
  line: token("line-strong"),
  signal: token("signal"),
};

export const initials = site.name
  .split(" ")
  .map((word) => word[0])
  .join("");

const sets = join(root, "_og", "space");
const backdrops = new Map(
  await Promise.all(
    (await readdir(sets)).map(async (file) => {
      const data = await readFile(join(sets, file));
      const address = `data:image/jpeg;base64,${data.toString("base64")}`;
      return [parse(file).name, address] as const;
    }),
  ),
);

/**
 * A page's ring in the space, as a data address, or the Work page's for a
 * file that has none yet (scripts/space/build-posters.mjs, part "share").
 */
export const backdrop = (name: string) =>
  backdrops.get(name) ?? backdrops.get("work");
