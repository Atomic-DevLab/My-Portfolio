/*
  The storyboard of the film that is cut to a song (D43). Every time in it
  is a beat (beat.mjs), counted from the film's first picture:

     0 - 16   no drums: close-ups in the dark, a lamp comes on with each clap
    16 - 31   the drums begin: the site boots, and flies to the name
    31 - 32   silence, and black
    32 - 48   the beat drops: Project Talos, its page, its pieces
    48 - 64   Nexus and its code; the archive, one object after the other
    64 - 78   a held bass: a long flight to About; the clock on Contact runs
    78 - 80   silence: the clock stands still, the lamps go out
    80 - 84   one last hit: the name

  It has two cameras. The first is in the space (`shot`, film.ts) and looks
  at the chrome objects from anywhere. The second (`camera`, at the end) is
  in the cutting room: it moves over the finished pictures, which are
  recorded twice as large as the film, so nothing is ever enlarged.
*/
import { BEAT, SONG } from "./beat.mjs";
import {
  clamp,
  mix,
  even,
  settle,
  gather,
  glide,
  go,
  kick,
  snare,
  bass,
  hand,
  lamp,
} from "./curves.mjs";

/** 1536 x 864, the page as a common laptop shows it. */
export const PICTURE = {
  width: 1536,
  height: 864,
  scale: 2.5,
  epoch: Date.UTC(2026, 11, 24, 17, 9, 10),
};

/* --- The shots ------------------------------------------------------------- */

/** What a close-up is before it says anything. */
const close = { hold: 1, clear: 1, blur: 5, room: 0, ring: 0, air: 0 };
/** Parts that rush in from the dark and lock exactly on a beat, then jolt
 *  with every kick. */
const lock = (b, on, from, jolt = 0.16) =>
  b < on
    ? from * (1 - gather(clamp((b - (on - 0.6)) / 0.6)))
    : jolt * kick(b, 4) * clamp((b - on) * 2);
/** The flash of an impact. */
const blaze = (b, on, fade = 3) =>
  b < on ? 0 : clamp((b - on) / 0.04) * Math.exp(-(b - on) * fade);

/** How the page's own object and room answer the music while its words are
 *  there to be read. */
const answer = (b) => ({
  hold: 0,
  ring: 1 + 0.9 * bass(b) + 0.5 * snare(b),
  room: 1 + 0.5 * snare(b),
  light: 1 + 0.22 * kick(b) + 0.12 * snare(b),
  signal: 1 + 0.5 * bass(b),
});

const NATURAL = () => 1;

/**
 * Each shot: between which beats, on which page, and for any moment of it
 * what the space's camera sees (`shot`), how visible the page's words are,
 * how fast the site's own time runs (`pace`), and how often the shutter
 * looks for one picture (`samples`). `scale` is how finely it is recorded:
 * 2.5 is twice the film's own size, 2 is enough where nothing zooms in.
 */
export const shots = [
  {
    name: "head",
    scale: 2,
    from: 0,
    to: 8,
    path: "/",
    words: () => 0,
    samples: () => 4,
    shot: (b) =>
      b < 4
        ? {
            ...close,
            lens: 14,
            view: go(b, 0, 4, 0.4, 0.47, even),
            yaw: go(b, 0, 4, 1.24, 0.94, even),
            pitch: go(b, 0, 4, 0.02, 0.08, even),
            shift: [0.05, 0.02],
            turned: [0, 0],
            sway: [go(b, 0, 4, -4, 2.5, even), 0, 0],
            light:
              0.3 * settle(clamp(b / 0.6)) +
              0.25 * lamp(b, 1) +
              0.45 * lamp(b, 3),
            signal: 0.25,
          }
        : {
            ...close,
            lens: 16,
            view: go(b, 4, 8, 0.6, 0.72, even),
            yaw: go(b, 4, 8, -0.62, -0.2, even),
            pitch: go(b, 4, 8, 0.02, 0.07, even),
            shift: [0, go(b, 4, 8, -0.06, 0.02, even)],
            turned: [0, 0],
            sway: [go(b, 4, 8, 4.5, -2, even), 0, 0],
            light: 0.35 + 0.35 * lamp(b, 4) + 0.35 * lamp(b, 7),
            signal: 0.1 + 1.1 * lamp(b, 5),
            ring: 0.9 * lamp(b, 7),
          },
  },
  {
    name: "shards",
    scale: 2,
    from: 8,
    to: 12,
    path: "/work/project-talos",
    words: () => 0,
    samples: () => 4,
    shot: (b) =>
      b < 10
        ? {
            ...close,
            lens: 20,
            view: go(b, 8, 10, 0.44, 0.4, even),
            yaw: go(b, 8, 10, 0.62, 0.4, even),
            pitch: go(b, 8, 10, 0.34, 0.24, even),
            shift: [go(b, 8, 10, 0.72, 0.6, even), -0.55],
            turned: [0, 0],
            open: go(b, 8, 10, 0.4, 0.24, even),
            sway: [go(b, 8, 10, 1.5, -1, even), 0, 0],
            light: 0.35 + 0.35 * lamp(b, 8) + 0.35 * lamp(b, 9),
          }
        : {
            ...close,
            lens: 24,
            view: go(b, 10, 12, 0.6, 0.52, even),
            yaw: go(b, 10, 12, -0.62, -0.36, even),
            pitch: go(b, 10, 12, -0.56, -0.44, even),
            shift: [0.25, go(b, 10, 12, -0.35, -0.42, even)],
            turned: [0, 0],
            open: go(b, 10, 12, 0.42, 0.24, even),
            sway: [go(b, 10, 12, -1, 1.5, even), 0, 0],
            light: 0.6 + 0.15 * lamp(b, 10) + 0.35 * lamp(b, 11),
          },
  },
  {
    name: "threads",
    scale: 2,
    from: 12,
    to: 14,
    path: "/work/nexus",
    words: () => 0,
    samples: () => 4,
    shot: (b) => ({
      ...close,
      lens: 18,
      view: go(b, 12, 14, 0.6, 0.54, even),
      yaw: go(b, 12, 14, 0.06, 0.24, even),
      pitch: go(b, 12, 14, -0.34, -0.27, even),
      turned: [0, 0],
      open: go(b, 12, 14, 0.62, 0.46, even),
      light: 0.3 + 0.45 * lamp(b, 12) + 0.3 * lamp(b, 13),
      signal: 0.4 + 0.8 * lamp(b, 13),
      sway: [go(b, 12, 14, 2, -2, even), 0, 0],
    }),
  },
  {
    name: "seconds",
    scale: 2,
    from: 14,
    to: 16,
    path: "/contact",
    words: () => 0,
    samples: () => 4,
    shot: (b) => ({
      ...close,
      lens: 16,
      view: go(b, 14, 16, 0.44, 0.38, even),
      yaw: go(b, 14, 16, 0.84, 0.66, even),
      pitch: go(b, 14, 16, 0.32, 0.26, even),
      shift: [-0.12, 0.12],
      turned: [0, 0],
      light: 0.3 + 0.45 * lamp(b, 14) + 0.3 * lamp(b, 15),
      signal: 1,
      now: PICTURE.epoch + go(b, 14, 16, -34, -6, gather) * 1000,
    }),
  },
  {
    // The site starts, as it does for every visitor.
    name: "boot",
    from: 16,
    to: 31.4,
    path: "/",
    intro: true,
    /** The intro's own times: its box is there on 16, the camera takes off
     *  on 20, and the page stands on 24. */
    skip: 0.95,
    pace: (b) => (b < 20 ? 0.678 : b < 24 ? 0.94 : 1),
    words: (b) => 1 - go(b, 27.6, 28.6, 0, 1),
    samples: () => 6,
    pointer: (b) => [go(b, 23, 30, 0.7, 0.4), 0.46],
    shot(b) {
      if (b < 24.5) return null;
      const near = go(b, 27.4, 31, 0, 1, (u) => u * u * (3 - 2 * u));
      return {
        ...answer(b),
        hold: near,
        clear: near,
        blur: 1 + near * 4,
        lens: 15,
        view: go(b, 27.4, 31, 0.86, 0.36, gather),
        yaw: -0.22,
        pitch: 0.05,
        room: (1 + 0.4 * kick(b)) * (1 - near),
        ring: (1 + 0.6 * kick(b)) * (1 - near * 0.8),
        light: b < 31 ? 1 + 0.2 * kick(b) - 0.35 * near : 0.06 * (1 - (b - 31)),
        signal:
          b < 31 ? 1 + 2 * near + 0.5 * kick(b) : 3 * Math.exp(-(b - 31) * 9),
      };
    },
  },
  {
    name: "talos",
    from: 31.4,
    to: 40,
    path: "/work/project-talos",
    words: (b) => go(b, 34.95, 35.45, 0, 1),
    samples: (b) => (b < 36 ? 8 : 4),
    pointer: (b) => [go(b, 35, 40, 0.75, 0.58), 0.42],
    shot(b) {
      const page = go(b, 34.1, 35.2, 1, 0);
      const flash = blaze(b, 32);
      return {
        ...answer(b),
        hold: page,
        clear: page,
        blur: 1 + page * 1.5,
        lens: go(b, 32, 35, 46, 34),
        view:
          b < 32
            ? go(b, 31.4, 32, 1.75, 1.34)
            : go(b, 32, 34.4, 1.34, 1.16, settle) * (1 - 0.07 * kick(b, 6)),
        yaw: b < 32 ? 0.96 : go(b, 32, 35, 0.92, 0.1, settle),
        pitch: go(b, 32, 35, -0.2, 0, settle),
        roll: go(b, 32, 34, 0.07, 0, settle),
        turned: page > 0.999 ? [0, 0] : undefined,
        open: lock(b, 32, 1.5),
        light:
          b < 32
            ? go(b, 31.4, 32, 0.12, 0.9, (u) => u * u)
            : 1 + 1.6 * flash + 0.35 * kick(b) + 0.2 * snare(b),
        room: b < 32 ? 0 : 1 + 2.2 * flash + 0.7 * snare(b),
        air: b < 32 ? 0 : 1 + 0.8 * flash,
        ring: b < 32 ? 0 : 0.8 + 2.6 * flash + 0.9 * bass(b),
        signal: 1 + flash,
      };
    },
  },
  {
    // One large picture; the second camera does the rest.
    name: "pieces",
    from: 40,
    to: 47.6,
    path: "/work/project-talos",
    still: { scale: 4, scroll: 1265 },
  },
  {
    name: "nexus",
    from: 47.6,
    to: 56,
    path: "/work/nexus",
    words: (b) => go(b, 50.95, 51.45, 0, 1),
    samples: (b) => (b < 52 ? 8 : 4),
    pointer: (b) => [go(b, 51, 56, 0.72, 0.6), 0.5],
    scroll: (b) => go(b, 53.35, 54.05, 0, 2067),
    shot(b) {
      const page = go(b, 50.1, 51.2, 1, 0);
      const flash = blaze(b, 48);
      return {
        ...answer(b),
        hold: page,
        clear: page,
        blur: 1 + page * 1.5,
        lens: go(b, 48, 51, 42, 34),
        view:
          b < 48
            ? 1.12
            : go(b, 48, 50.4, 1.5, 1.28, settle) * (1 - 0.07 * kick(b, 6)),
        yaw: b < 48 ? -0.5 : go(b, 48, 51, -0.46, 0.05, settle),
        pitch: b < 48 ? -0.16 : go(b, 48, 51, -0.16, 0.02, settle),
        roll: go(b, 48, 50, -0.07, 0, settle),
        turned: page > 0.999 ? [0, 0] : undefined,
        // Below the opening the page itself takes it apart.
        open: b < 53.2 ? lock(b, 48, 3.4, 0.3) : undefined,
        light:
          b < 48
            ? go(b, 47.6, 48, 0.12, 0.9, (u) => u * u)
            : 1 + 1.3 * flash + 0.3 * kick(b) + 0.2 * snare(b),
        room: b < 48 ? 0 : 1 + 2.2 * flash + 0.7 * snare(b),
        air: b < 48 ? 0 : 1 + 0.8 * flash,
        ring: b < 48 ? 0 : 0.8 + 2.6 * flash + 0.9 * bass(b),
        signal: 1 + flash + 0.8 * bass(b),
      };
    },
  },
  {
    // The archive, and from it the long flight to About.
    name: "archive",
    from: 56,
    to: 72,
    path: "/work",
    words: (b) => go(b, 69.7, 70.3, 1, 0),
    // At the flight's fastest, fewer would show as copies of one thing.
    samples: (b) =>
      b > 64.45 && b < 65.55 ? 32 : b > 64.2 && b < 66.3 ? 14 : 5,
    /** The flight lands on the clap of 67. */
    pace: (b) => (b > 63.9 && b < 68 ? 1.3 : 1),
    /** Which file is shown from which beat on. */
    files: [
      [55, "project-talos"],
      [57, "nexus"],
      [59, "the-dossier"],
      [60, "project-talos"],
      [61, "nexus"],
      [63, "the-dossier"],
    ],
    press: { at: 63.88, link: 'header a[href="/about"]' },
    // It leaves the link once the page is there.
    pointer: (b) => (b < 66.4 ? null : [go(b, 66.4, 69, 0.5, 0.62), 0.47]),
    shot(b) {
      const since = Math.max(
        ...this.files.map(([on]) => on).filter((on) => on <= b),
      );
      if (b < 63.9) {
        const flash = blaze(b, since, 4);
        return {
          ...answer(b),
          // Each object swings in and locks within half a beat.
          age: since < 56 ? 99 : go(b, since, since + 0.9, 1.5, 4.2, settle),
          turned:
            since < 56 || b > since + 0.8
              ? undefined
              : [go(b, since, since + 0.8, -1.1, 0, settle), 0],
          light: 1 + 0.7 * flash + 0.2 * kick(b),
          ring: 1 + 1.4 * flash + 0.8 * bass(b),
          room: 1 + 0.9 * flash,
        };
      }
      if (b < 69.4)
        return {
          hold: 0,
          light: 1 + 0.15 * snare(b),
          // It was complete at the click, and stays so while it is in sight.
          age: b < 64.5 ? 99 : undefined,
        };
      const near = go(b, 69.4, 72.2, 0, 1);
      return {
        hold: near,
        clear: near,
        blur: 1 + near * 3,
        lens: 20,
        view: 0.78,
        yaw: 0.92,
        pitch: 0.12,
        ring: 1 + 0.6 * snare(b),
        light: 1 + 0.2 * snare(b),
      };
    },
  },
  {
    name: "clock",
    scale: 2,
    from: 72,
    to: 80,
    path: "/contact",
    words: (b) => go(b, 74.95, 75.5, 0, 1) * (1 - go(b, 78.1, 78.7, 0, 1)),
    // The faster the hand, the more often: or it would show as many hands.
    samples: (b) => (b < 75 ? 14 : b < 78.3 ? 8 : 3),
    pointer: (b) => [go(b, 74, 78, 0.8, 0.66), 0.5],
    shot(b) {
      const page = go(b, 73.9, 75.2, 1, 0);
      const out = go(b, 78.2, 79.6, 1, 0, (u) => 1 - (1 - u) ** 2);
      return {
        hold: page,
        clear: page,
        blur: 1 + page * 3,
        lens: go(b, 72, 75, 20, 30),
        view: go(b, 71.4, 74.8, 0.46, 1),
        yaw: go(b, 71.2, 75, -0.92, -0.1),
        pitch: go(b, 71.2, 75, -0.24, 0),
        shift: [go(b, 72, 74, 0.1, 0), 0],
        turned: page > 0.999 ? [0, 0] : undefined,
        // Its hands race, and stop with the bass.
        now:
          PICTURE.epoch +
          1000 *
            (62 - 300 * (1 - go(b, 72, 78.2, 0, 1, (u) => 1 - (1 - u) ** 2))),
        light: (1 + 0.2 * snare(b)) * out,
        signal: b < 79.9 ? 0.25 + 0.75 * out : 0.25,
        ring: (1 + 0.7 * snare(b)) * out * out,
        room: out * out,
      };
    },
  },
  {
    name: "name",
    scale: 2,
    from: 80,
    to: SONG.beats,
    path: "/",
    words: () => 1,
    samples: () => 4,
    pointer: (b) => [go(b, 80, 84, 0.36, 0.56), 0.44],
    shot(b) {
      const flash = blaze(b, 80, 2);
      return {
        ...answer(b),
        light: 1 + 1.3 * flash + 0.2 * kick(b),
        room: 1 + 2 * flash,
        ring: 1 + 2 * flash + 0.8 * bass(b),
        signal: 1 + 1.5 * flash,
      };
    },
  },
].map((one) => ({ pace: NATURAL, words: () => 1, samples: () => 4, ...one }));

/* --- The second camera ----------------------------------------------------- */

/** Over the large picture of the three pieces: where each one stands. */
const PIECES = {
  dossier: { x: 0.276, y: 0.319, zoom: 2.2 },
  face: { x: 0.288, y: 0.345, zoom: 3.3 },
  akira: { x: 0.724, y: 0.286, zoom: 2.26 },
  letters: { x: 0.756, y: 0.262, zoom: 3.3 },
  line: { x: 0.679, y: 0.777, zoom: 1.74 },
};
/** Which piece from which beat on, and how long the way there takes. */
const TOUR = [
  ["dossier", 40, 0],
  ["face", 41.5, 0.55],
  ["akira", 43, 0.7],
  ["letters", 44.5, 0.45],
  ["line", 45.76, 0.75],
];

function tour(b) {
  let at = PIECES.dossier;
  for (const [name, on, long] of TOUR) {
    if (!long) continue;
    // It leaves early, and has all but arrived on its beat.
    const u = clamp((b - (on - long * 0.85)) / long);
    if (u <= 0) break;
    const to = PIECES[name];
    const e = glide(u);
    at = {
      x: mix(at.x, to.x, e),
      y: mix(at.y, to.y, e),
      // On a long way it steps back, to see where it is going.
      zoom:
        at.zoom *
        (to.zoom / at.zoom) ** e *
        (1 -
          0.34 * Math.hypot(to.x - at.x, to.y - at.y) * Math.sin(Math.PI * e)),
    };
  }
  return at;
}

/** From one part of a page to the next: each `[beat, zoom, x, y]` is where
 *  it has arrived on that beat. */
function travel(b, stops, long = 0.9) {
  let at = stops[0].slice(1);
  for (const [on, ...next] of stops.slice(1)) {
    const e = go(b, on - long * 0.87, on + long * 0.13, 0, 1);
    at = at.map((value, i) =>
      i ? mix(value, next[i], e) : value * (next[0] / value) ** e,
    );
  }
  return { zoom: at[0], x: at[1], y: at[2] };
}

/**
 * Where the film is on its pictures at a beat: `x` and `y` are the middle
 * of what is seen (0 to 1), `zoom` how close, `roll` in radians, `bars` how
 * much of the height the black bars take, `level` how bright it is.
 */
export function camera(b) {
  const beat = 0.028 * kick(b, 5) + 0.02 * snare(b, 4.5);
  /** Leaves a shot by falling into it. */
  const dive = (end, long = 0.32, much = 0.7) =>
    1 + much * gather(clamp((b - (end - long)) / long)) * (b < end ? 1 : 0);
  /** Comes out of one the same way. */
  const land = (on, long = 0.9, much = 0.3) =>
    b < on ? 1 : 1 + much * (1 - settle(clamp((b - on) / long)));
  let x = 0.5;
  let y = 0.5;
  let zoom = 1.006;
  let roll = 0;
  let level = 1;

  if (b < 16) {
    zoom = 1.02 + 0.008 * hand(b, 3);
    level = go(b, 0, 0.3, 0, 1);
  } else if (b < 31.4) {
    zoom = go(b, 16, 20, 1.72, 1.94, even) * go(b, 19.9, 22.6, 1, 1 / 1.92);
    zoom *= 1 + beat * 1.3 + go(b, 23.5, 28, 0, 0.055);
    y = go(b, 24, 29, 0.5, 0.52);
  } else if (b < 40) {
    // The page, its words, its mark.
    ({ x, y, zoom } = travel(b, [
      [32, 1.006, 0.5, 0.5],
      [37, 1.78, 0.285, 0.35],
      [39, 1.86, 0.731, 0.48],
    ]));
    zoom *= land(32, 1.1, 0.16) * (1 + beat);
    zoom *= go(b, 35.4, 36.4, 1, 1.015, even) * go(b, 37, 40, 1, 1.05, even);
    zoom *= dive(40, 0.4, 0.9);
  } else if (b < 47.6) {
    ({ x, y, zoom } = tour(b));
    zoom *= land(40, 0.8, 0.35) * (1 + beat * 1.2) * (1 + (b - 40) * 0.006);
    zoom *= dive(47.6, 0.35, 0.8);
    level = 1 - 0.9 * gather(clamp((b - 47.2) / 0.4));
  } else if (b < 56) {
    // The page, its words, its code.
    ({ x, y, zoom } = travel(
      b,
      [
        [48, 1.006, 0.5, 0.5],
        [52, 1.78, 0.285, 0.3],
        [54.3, 1.86, 0.727, 0.487],
      ],
      1,
    ));
    zoom *= land(48, 1.1, 0.16) * (1 + beat) * go(b, 52, 56, 1, 1.05, even);
    zoom *= dive(56, 0.36, 0.9);
  } else if (b < 72) {
    // The whole page, its object, its list, its object, and out.
    ({ x, y, zoom } = travel(b, [
      [56, 1.006, 0.5, 0.5],
      [59, 2.06, 0.757, 0.53],
      [61, 1.86, 0.275, 0.57],
      [63, 1.006, 0.5, 0.5],
    ]));
    zoom *= land(56, 1, 0.3) * (1 + beat * 1.1);
    zoom *= go(b, 67.4, 70, 1, 1.04);
  } else if (b < 80) {
    zoom *= (1 + beat) * go(b, 75.4, 78.4, 1, 1.05);
    level = go(b, 79.3, 79.8, 1, 0);
  } else {
    zoom = go(b, 80, 81.2, 1.12, 1.02, settle) * go(b, 80.6, 84, 1, 0.985);
    zoom *= 1 + beat * 0.7;
    level = go(b, 82.2, 83.8, 1, 0);
  }

  // Never past the picture's edge.
  x = clamp(x, 0.5 / zoom, 1 - 0.5 / zoom);
  y = clamp(y, 0.5 / zoom, 1 - 0.5 / zoom);

  // Heavier hands once the beat is there.
  const loud = b < 32 ? 0.35 : b < 64 ? 1 : b < 78 ? 0.4 : 0.5;
  const strike = kick(b, 7);
  roll += 0.0016 * loud * hand(b * 1.6, 1);
  roll += 0.0042 * loud * strike * Math.sin(b * 23);
  y += (0.0045 * loud * strike * Math.cos(b * 19)) / zoom;
  x += (0.0012 * loud * hand(b * 1.4, 4)) / zoom;
  zoom *= 1 + Math.abs(roll) * 1.9;

  // Cinema's black bars: they close on the quiet part, open for the name,
  // close again before the silence, and the drop tears them open.
  const wide = (1 - 1920 / 1080 / 2.39) / 2;
  const bars =
    b < 24.6
      ? go(b, 22.6, 24.2, wide, 0)
      : b < 32
        ? go(b, 28, 30.8, 0, wide)
        : b < 48
          ? go(b, 32, 32.5, wide, 0, settle)
          : b < 80
            ? go(b, 76.6, 79, 0, wide)
            : go(b, 80, 80.35, wide, 0, settle);
  return { x, y, zoom, roll, bars, level };
}

/** The song under it: from the first beat, and how it leaves. */
export const sound = {
  file: ".verify/film/song/sound.f32",
  fadeIn: 0.02,
  fadeOut: [81.6 * BEAT, 84 * BEAT],
};
