import { Archivo, Martian_Mono } from "next/font/google";

// D3: Archivo for display and body, Martian Mono for HUD data and labels.
// Both are variable fonts. Archivo also loads its width axis (62 to 125),
// which gives the extended display headings (font-stretch: 125%).
export const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const martianMono = Martian_Mono({
  subsets: ["latin"],
  variable: "--font-martian",
  display: "swap",
});
