import { Martian_Mono, Michroma, Saira } from "next/font/google";

/*
  D26 type system:
  - Michroma: display, headings and controls. Wide, squared and light, the
    closest free face to the T-012 sheet titles (a Microgramma-style
    extended). One weight only, so nothing may ask it for bold.
  - Saira: body text. Clean and technical, and easy to read at length.
  - Martian Mono: real data and the system voice (file IDs, years, labels).
*/
export const michroma = Michroma({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-michroma",
  display: "swap",
});

export const saira = Saira({
  subsets: ["latin"],
  variable: "--font-saira",
  display: "swap",
});

export const martianMono = Martian_Mono({
  subsets: ["latin"],
  variable: "--font-martian",
  display: "swap",
});
