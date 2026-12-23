import { Martian_Mono } from "next/font/google";
import localFont from "next/font/local";

/*
  The type system (D40): one typeface, Orbitron by Matt McInerney, which is
  the lettering of the owner's own sheets. One file (scripts/type/build.mjs)
  holds every weight from 400 to 900. The voices are the `type-*` roles in
  globals.css:
    title   the heaviest cut: a few big words
    light   the lightest cut, large: the role, figures, dates
    label   small capitals, set wide: labels, buttons, data
    text    everything that is read
  A piece of text keeps its weight for good. Nothing gets bolder when it is
  pointed at (the owner's rule, 2026-12-23).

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
 * M, N and W for a page's own title: the designer drew each of them twice.
 * The second M stands on three legs, the N is an arch and the W a box, so a
 * big word looks built. In smaller titles they are hard to read ("identity"
 * with an arch for its N), so those have the plain ones. A page can only ask for all of a typeface's second letters at
 * once (`salt`), and some of the others are hard to read. So this is the
 * same file under a second name, for these three letters alone. The browser
 * takes them from here and all others from the font above. It downloads the
 * file once, as long as `preload` and `adjustFontFallback` are the same for
 * both: Next.js puts them into the file's address. A browser too old for the
 * last line shows the plain letters.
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

export const martianMono = Martian_Mono({
  subsets: ["latin"],
  variable: "--font-martian",
  display: "swap",
  preload: false,
});
