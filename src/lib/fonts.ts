import { Chakra_Petch, Martian_Mono } from "next/font/google";
import localFont from "next/font/local";

/*
  The type system (D38):
  - Dossier: the site's own typeface, drawn in code (scripts/type). Heavy
    (900) for titles, medium (500) for controls and small headings, light
    (300) for labels, data and the system voice. Capitals only: small
    letters show the capitals. All three files are 8 KB together.
  - Chakra Petch: everything that is read. Square letters whose corners
    are cut like the frames' and Dossier's, and easy to read at length.
  - Martian Mono: code, and nothing else. Loaded only where code is shown.
*/
export const dossier = localFont({
  src: [
    { path: "../fonts/dossier-light.woff2", weight: "300", style: "normal" },
    { path: "../fonts/dossier-medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/dossier-heavy.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-dossier",
  display: "swap",
});

export const chakraPetch = Chakra_Petch({
  weight: ["400", "600"],
  subsets: ["latin"],
  variable: "--font-chakra",
  display: "swap",
});

export const martianMono = Martian_Mono({
  subsets: ["latin"],
  variable: "--font-martian",
  display: "swap",
  preload: false,
});
