import { Martian_Mono } from "next/font/google";
import localFont from "next/font/local";

/*
  The type system (D42): two typefaces, each with its own job.
    Jura       thin capitals for titles, and every sentence
    Orbitron   labels, buttons and figures: the dossier's instruments
  Both files come from scripts/type/build.mjs and hold every weight. The
  voices are the `type-*` roles in globals.css. A piece of text keeps its
  weight for good: nothing gets bolder when it is pointed at (the owner's
  rule, 2026-12-23).

  Martian Mono: code, and nothing else. Loaded only where code is shown.
*/
export const orbitron = localFont({
  src: "../fonts/orbitron.woff2",
  weight: "400 900",
  variable: "--font-orbitron",
  display: "swap",
  // Its stand-in while it loads is written by hand (globals.css).
  adjustFontFallback: false,
  // Capitals (0.72 em) stand exactly in the middle of their line.
  declarations: [
    { prop: "ascent-override", value: "96%" },
    { prop: "descent-override", value: "24%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});

/**
 * M, N and W for the MA mark (BrandMark): the designer drew each of them
 * twice, and the second M stands on three legs. A page can only ask for all
 * of a typeface's second letters at once (`salt`). So this is the same file
 * under a second name, for these three letters alone. The browser downloads
 * it once, as long as `preload` and `adjustFontFallback` are the same for
 * both: Next.js puts them into the file's address. A browser too old for
 * the last line shows the plain letters.
 */
export const orbitronCut = localFont({
  src: "../fonts/orbitron.woff2",
  weight: "400 900",
  variable: "--font-orbitron-cut",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    { prop: "ascent-override", value: "96%" },
    { prop: "descent-override", value: "24%" },
    { prop: "line-gap-override", value: "0%" },
    { prop: "unicode-range", value: "U+4D, U+4E, U+57" },
    // In single quotes: Turbopack cannot read double ones here (16.4.6).
    { prop: "font-feature-settings", value: "'salt'" },
  ],
});

/** Jura, Latin letters only. Its capitals (0.633 em) stand exactly in the
 *  middle of their line too. */
export const titleFace = localFont({
  src: "../fonts/title.woff2",
  weight: "100 900",
  variable: "--font-title-face",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    { prop: "ascent-override", value: "93.0%" },
    { prop: "descent-override", value: "29.7%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});

export const martianMono = Martian_Mono({
  subsets: ["latin"],
  variable: "--font-martian",
  display: "swap",
  preload: false,
});
