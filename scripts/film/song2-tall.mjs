/*
  The second film (song2.mjs) for a phone that is held upright: the same
  song, beats and ideas, but every shot is composed for 1080 by 1920, and
  the pages are the site's own phone pages. Nothing is cut out of the wide
  film, so nothing is lost at its sides.

  Reels and the like lay their own buttons over the bottom and the right of
  the picture, so the words keep away from both.
*/
import {
  even,
  gather,
  glide,
  go,
  hand,
  kick,
  mix,
  settle,
  snare,
  steps,
} from "./curves.mjs";
import { signsOn } from "./signs.mjs";
import * as first from "./song.mjs";
import * as wide from "./song2.mjs";

export { sound } from "./song.mjs";
export const folder = ".verify/film/song2-tall";
export const size = { w: 1080, h: 1920 };
export const PICTURE = { ...first.PICTURE, width: 432, height: 768, scale: 4 };

const INK = "#0b0c0e";
export const pictures = {
  ...wide.pictures,
  name: { words: "MUHAMMAD\nABDULLAH", gap: 0.2, size: 420, ink: INK },
};
const AKIRA = 4800 / 2463;
const DOSSIER = 2667 / 1602;
const CODE = 2.02;

const the = (story, name) => story.shots.find((shot) => shot.name === name);
/** A shot of one of the wide films, seen from further away: `more` times as
 *  much of it from top to bottom. `change` may alter anything else. */
const tall = (story, name, more, change = (shot) => shot, rest = {}) => {
  const one = the(story, name);
  return {
    ...one,
    kept: false,
    scale: undefined,
    ...rest,
    shot(b) {
      const shot = one.shot.call(this, b);
      if (!shot) return shot;
      const much = typeof more === "function" ? more(b) : more;
      return change(
        shot.view === undefined ? shot : { ...shot, view: shot.view * much },
        b,
      );
    },
  };
};
/** Only the second half of `cast`, or any other part of it, moved. */
const recast = (make) => (shot, b) => ({
  ...shot,
  cast: shot.cast.map((one, i) => make(one, i, b)),
});

/** Where the five objects stand here: one in the middle, four around it. */
const FAMILY = {
  head: [0, 0, 0],
  talos: [-0.46, 0.98, -0.25],
  server: [0.46, 0.98, -0.25],
  monogram: [-0.46, -0.98, -0.25],
  clock: [0.46, -0.98, -0.25],
};
const SIZES = {
  head: 1.05,
  talos: 0.72,
  server: 0.68,
  monogram: 0.72,
  clock: 0.68,
};

export const shots = [
  tall(first, "head", (b) => (b < 4 ? 1.25 : 1.5)),
  tall(first, "shards", 1.45),
  tall(first, "threads", 1.5),
  tall(first, "seconds", 1.5),
  // The words below the object, as wide as the picture allows.
  tall(
    wide,
    "cards",
    (b) => (b < 26.26 ? 2.55 : b < 27 ? 2.95 : 3.2),
    recast((one) =>
      one.show
        ? {
            ...one,
            at: [0, one.show === "head" ? 0.75 : 0.62, one.at[2]],
            size: one.size * (one.show === "server" ? 0.95 : 0.85),
          }
        : { ...one, at: [0, -0.62, one.at[2]] },
    ),
  ),
  // (The cards stand in the middle of it.)
  tall(first, "boot", 1.55, undefined, { hole: [25.5, 27.76] }),
  tall(first, "talos", 1.72, undefined, { to: 33.76 }),
  tall(wide, "tunnel", 1.36, (shot) => ({ ...shot, lens: 91 })),
  tall(
    wide,
    "white",
    (b) =>
      steps(
        b,
        [
          [36, 1.55],
          [37.51, 1.75],
          [37.76, 2.1],
        ],
        0.5,
      ),
    // The word stands on its side, as on a poster.
    recast((one, i, b) =>
      i
        ? one
        : {
            ...one,
            at: [0.02, 0.06 * (b - 36) - 0.05, -0.75],
            size: one.size * 0.98,
            turned: [0, 0, -Math.PI / 2],
          },
    ),
  ),
  { ...the(first, "talos"), from: 38.5, to: 40, scale: 5 },
  {
    ...the(wide, "gallery"),
    scale: undefined,
    shot(b) {
      const shot = the(wide, "gallery").shot(b);
      const to = go(b, 41.14, 41.6, 0, 1);
      // All of the dossier, then its face; the banner from its mark on.
      const near = go(b, 40.45, 41.05, 0, 1);
      const [x, y] = [0.445 - 0.5, 0.5 - 0.575];
      return {
        ...shot,
        view: mix(
          mix(DOSSIER / 0.5625, 0.92, near) * 1.03,
          mix(0.98, 1.8, go(b, 41.8, 42.9, 0, 1)),
          to,
        ),
        // (Further along the banner than the wide film goes: to its line.)
        aim: shot.aim.map(
          (v, i) =>
            v +
            [x * DOSSIER, y, 0][i] * near * (1 - to) +
            [0.16, 0, 0.22][i] * go(b, 41.8, 42.9, 0, 1),
        ),
      };
    },
  },
  {
    ...the(wide, "tiles"),
    scale: undefined,
    shot(b) {
      const shot = the(wide, "tiles").shot(b);
      return {
        ...shot,
        view:
          2 *
          1.06 *
          go(b, 43, 44.01, 1.4, 1, gather) *
          go(b, 44.01, 45.6, 1.02, 0.985, even),
        // The poster's two halves, one above the other.
        cast: shot.cast.map((one) => {
          const right = one.part[0] >= 0.5;
          return {
            ...one,
            at: [
              one.at[0] + (right ? -1 : 1) * (AKIRA / 4),
              one.at[1] + (right ? -0.5 : 0.5),
              one.at[2],
            ],
          };
        }),
      };
    },
  },
  tall(wide, "details", (b) => (b > 46.5 && b < 47 ? 1.9 : 1.5)),
  tall(wide, "tower", 1.2),
  tall(wide, "city", 1.15),
  { ...the(first, "nexus"), from: 52, to: 53.4, scale: 5 },
  tall(wide, "code", 1, (shot, b) => {
    const end = go(b, 55.16, 55.7, 0, 1);
    return {
      ...shot,
      view: shot.view * mix(1.35, 2.95, end),
      aim: [mix(shot.aim[0], -0.065 * CODE, end), shot.aim[1], 0],
    };
  }),
  tall(wide, "army", (b) => go(b, 56.6, 57.4, 1.75, 1.35)),
  {
    // The archive is one long list here: down it, a file with each hit.
    ...the(wide, "files"),
    scale: 5,
    files: undefined,
    // Down to its end and back first: then every file is there already.
    seen: 2500,
    scroll: (b) =>
      steps(
        b,
        [
          [58.4, 150],
          [58.5, 405],
          [59.02, 1160],
          [59.4, 1850],
        ],
        0.34,
      ),
    shot: () => ({ hold: 0 }),
  },
  tall(wide, "sun", 1.8),
  tall(
    wide,
    "family",
    (b) =>
      steps(
        b,
        [
          [61.5, 1.9],
          [61.84, 1.95],
          [62.51, 1.4],
          [63.26, 1.16],
        ],
        0.42,
      ),
    (shot) => ({
      ...shot,
      aim: [0, 0, -0.1],
      cast: shot.cast.map((one) => {
        const [x, y, z] = FAMILY[one.show];
        // How far it still has to come stays the same.
        const own = wide.FAMILY.find(({ show }) => show === one.show);
        const from = one.at[2] - own.at[2];
        return { ...one, at: [x, y, z + from], size: SIZES[one.show] };
      }),
    }),
  ),
  {
    ...the(first, "archive"),
    from: 63.7,
    to: 69.4,
    files: undefined,
    press: { at: 63.88, link: 'header a[href="/about"]', hidden: true },
    pointer: undefined,
    shot: () => ({ hold: 0 }),
  },
  tall(wide, "initials", (b) => mix(2.05, 1, go(b, 70.4, 72, 0, 1))),
  tall(wide, "dial", (b) => mix(1, 1.5, go(b, 72.2, 73.4, 0, 1))),
  { ...the(first, "clock"), from: 75, to: 80, scale: 5 },
  { ...the(first, "name"), from: 80, to: 81.5, scale: 5 },
  tall(
    wide,
    "end",
    1.5,
    recast((one) =>
      one.picture
        ? { ...one, at: [0, -0.66, 0], size: 0.4 }
        : { ...one, at: [0, 0.3, 0] },
    ),
  ),
];

/** The light goes down while something bright rushes by, or it would flash:
 *  the city as it comes near, and the archive between two of its files. */
function light(b) {
  if (b >= 51 && b < 52) return go(b, 51.45, 51.85, 1, 0.25, even);
  if (b < 58.5 || b >= 59.76) return 1;
  const moves = [58.5, 59.02, 59.4];
  return Math.min(
    ...moves.map((on) =>
      b < on
        ? go(b, on - 0.07, on, 1, 0.3, even)
        : go(b, on + 0.12, on + 0.3, 0.3, 1),
    ),
  );
}

/* --- The second camera ----------------------------------------------------- */
export function camera(b) {
  const strike = kick(b, 7);
  const loud = b < 32 ? 0.35 : b < 64 ? 0.7 : 0.4;
  const roll =
    0.0016 * loud * hand(b * 1.6, 1) +
    0.0034 * loud * strike * Math.sin(b * 23);
  let zoom =
    (1.012 + 0.018 * strike + 0.01 * snare(b)) * (1 + Math.abs(roll) * 1.9);
  let y = 0.5;
  /** Onto a page from something on it: how close, and how far down it is. */
  const from = (on, long, near, at, ease) => {
    const u = go(b, on, on + long, 0, 1, ease);
    zoom *= near ** (1 - u);
    y = mix(at, 0.5, u);
  };
  if (b >= 38.5 && b < 40) from(38.5, 0.85, 2, 0.64, settle);
  if (b >= 52 && b < 53.4) from(52, 0.6, 1.8, 0.29, settle);
  if (b >= 67 && b < 69.4) zoom *= go(b, 67, 69.4, 1, 1.05);
  if (b >= 75 && b < 78) from(75, 1.9, 1.65, 0.295, glide);
  if (b >= 80 && b < 81.5) from(80, 1.2, 1.12, 0.5, settle);
  // Never past the picture's edge.
  y = Math.min(1 - 0.5 / zoom, Math.max(0.5 / zoom, y));
  const { slice, level } = wide.camera(b);
  return { x: 0.5, y, zoom, roll, bars: 0, level: level * light(b), slice };
}
/** How much of the picture the page's header takes: it does not scroll. */
export const header = 0.073;

export const signs = signsOn({
  ...{ w: 1080, h: 1920, x: 96, top: 236, bottom: 330, size: 25 },
  // The tower fills the picture here: no room for its labels.
  without: [48.2],
  // The word stands where the lower two would be.
  topOnly: [36.2],
  family: [
    [0.27, 0.32, 61.84, "TALOS"],
    [0.73, 0.32, 62.26, "NEXUS"],
    [0.27, 0.9, 62.51, "ABOUT"],
    [0.73, 0.9, 63.26, "CONTACT"],
  ],
});
