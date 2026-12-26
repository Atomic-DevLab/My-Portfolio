/*
  The small print of the second film (song2.mjs): labels at the picture's
  edges, in the site's own type, that come and go with the hits. Each says
  something true about what is in the picture: a file's number, its kind, its
  year. cut.mjs writes them over the finished pictures, 1920 by 1080.
*/
import { clamp, go, kick, settle } from "./curves.mjs";

const WHITE = "#f2f0ec";
const DARK = "#0b0c0e";
const RED = "#e5352b";

/** What stands in the corners, and between which beats: top left, top right,
 *  bottom left, bottom right. */
const CORNERS = [
  [36.2, 38.5, ["MA-001", "2026", "BRAND IDENTITY", "PROJECT TALOS"], DARK],
  // (The dossier and the poster are full of their own small print.)
  [41.7, 43, ["", "", "MA-001 // BANNER", "BRAND IDENTITY"]],
  [48.2, 50, ["MA-007", "2026", "NEXUS", "HTTP SERVER IN C++"]],
  [57.05, 58.5, ["", "", "MA-008 // THE DOSSIER", "THIS WEBSITE"]],
  [60.05, 61.5, ["M.ABDULLAH", "EST. 2026", "DESIGN ENGINEER", "PAKISTAN"]],
  [69.7, 71.4, ["", "", "OPERATOR PROFILE", "M.ABDULLAH"]],
  [73.2, 75, ["", "", "LOCAL TIME", "ASIA/KARACHI"]],
];

/** Over the city there is no empty corner: these stand on plates. */
const PLATES = [
  [50.4, 0, "A THREAD POOL"],
  [50.7, 1, "MULTITHREADED"],
];

/**
 * The signs of a film `w` by `h` pixels: how far from its edges they stand
 * (`x`, `top`, `bottom`), how large they are, and where each of the five
 * objects has its name, with its hit: [across, down, beat, name]. `without`
 * leaves out the corners that begin at those beats, `topOnly` their lower half.
 */
export const signsOn = ({
  w: W,
  h: H,
  x: EDGE,
  top,
  bottom,
  size,
  family,
  without = [],
  topOnly = [],
}) =>
  function signs(b) {
    const all = [];
    /** It comes out within a tenth of a second. */
    const out = (on) => settle(clamp((b - on) / 0.3));
    for (const [on, off, words, ink = WHITE] of CORNERS) {
      if (b < on || b >= off || without.includes(on)) continue;
      words.forEach((text, i) => {
        if (!text || (i > 1 && topOnly.includes(on))) return;
        const right = i % 2;
        const above = i < 2;
        all.push({
          text,
          ink,
          size,
          side: right,
          x: right ? W - EDGE : EDGE + (above ? 0 : size * 1.25),
          y: above ? top + size * 0.86 : H - bottom,
          open: out(on + i * 0.06),
        });
      });
      if (topOnly.includes(on)) continue;
      // One small red square beats with the kick.
      const beat = 0.35 + 0.65 * kick(b, 5);
      all.push({
        box: [size * 0.57, size * 0.57],
        ink: RED,
        x: EDGE,
        y: H - bottom - size * 0.66,
        fade: beat,
      });
    }
    for (const [on, right, text] of PLATES) {
      if (b < on || b > 51.72) continue;
      const open = out(on);
      const x = right ? W - EDGE : EDGE;
      const long = size * 14.3;
      all.push(
        {
          box: [long, size * 2.95],
          ink: "#050506",
          x: right ? x - long + size : x - size,
          y: H - bottom - size * 1.9,
          open,
        },
        { text, x, y: H - bottom, size, side: right, open },
      );
    }
    if (b > 61.5 && b < 63.9)
      for (const [x, y, on, text] of family) {
        if (b < on) continue;
        const open = out(on);
        all.push(
          { text, x: W * x, y: H * y, size, side: 0.5, open },
          {
            box: [90, 2],
            ink: RED,
            x: W * x - 45,
            y: H * y + size * 1.05,
            open,
          },
        );
      }
    // The silence says what the owner's banner says.
    const line = (on, text) => {
      if (b < on || b > 79.86) return;
      all.push({
        text,
        face: "Jura",
        weight: 300,
        size: 40,
        gap: 0.24,
        x: EDGE,
        y: H / 2 + (on < 79 ? -14 : 50),
        fade: go(b, on, on + 0.4, 0, 1),
      });
    };
    line(78.55, "THE LOUDEST SYSTEM OVERRIDE");
    line(79.1, "IS THE ONE THEY NEVER HEAR");
    if (b > 82 && b < 83.76)
      all.push({
        text: "DESIGN ENGINEER",
        ink: DARK,
        size: size * 1.15,
        gap: 0.5,
        side: 0.5,
        x: W / 2,
        y: H * 0.925,
        open: out(82),
      });
    return all;
  };
