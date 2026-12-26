/*
  The second storyboard to the same song (D43). The first one (song.mjs)
  repeated itself after the drop: object, page, title, zoom, four times over.
  The rule here: after the drop no idea is seen twice. Every bar has a place
  of its own, and answers the drums in a way of its own.

     0 - 16   as before: close-ups in the dark, a lamp with each clap
    16 - 25   as before: the site boots, and flies to the name
    25 - 28   three lines of the operator's, a kick each
    28 - 34   as before: into the red light, silence, and the mark slams shut
    34 - 36   a tunnel of marks; the kicks throw the camera through them
    36 - 38   its end is a white room: TALOS, and the mark turns on the kicks
    38 - 40   the project's page
    40 - 43   its pieces, hung in the dark
    43 - 46   the poster flies together, tile by tile, and apart again
    46 - 48   four details, a kick each
    48 - 50   Nexus: down a tower of servers
    50 - 52   a city of them; the clap sends a wave through it
    52 - 56   its page, and along the lines of its code
    56 - 58   the head, and the army behind it
    58 - 60   the archive, file by file
    60 - 61   the head before a red sun
    61 - 64   all five objects, one with each hit
    64 - 69   as before: the long flight to About
    69 - 72   through the initials, along their red line ...
    72 - 75   ... which is the second hand of a clock
    75 - 80   as before: Contact; the clock stands still, and it is silent
    80 - 84   the last hit: the name
*/
import {
  chance,
  clamp,
  even,
  gather,
  glide,
  go,
  hand,
  keys,
  kick,
  lamp,
  mix,
  settle,
  snare,
  steps,
} from "./curves.mjs";
import { signsOn } from "./signs.mjs";
import * as first from "./song.mjs";

export { sound } from "./song.mjs";
export const signs = signsOn({
  ...{ w: 1920, h: 1080, x: 84, top: 78, bottom: 78, size: 21 },
  family: [
    [0.1, 0.904, 62.51, "ABOUT"],
    [0.295, 0.904, 61.84, "TALOS"],
    [0.5, 0.904, 61.51, "THE DOSSIER"],
    [0.705, 0.904, 62.26, "NEXUS"],
    [0.895, 0.904, 63.26, "CONTACT"],
  ],
});
export const { PICTURE } = first;
export const folder = ".verify/film/song2";

/* --- What hangs in the space ---------------------------------------------- */
const INK = "#0b0c0e";
export const pictures = {
  dossier: { file: "MoodBoard/1-05.png", wide: 2667 },
  akira: { file: "MoodBoard/123231-01.png", wide: 4800, paper: "#fff" },
  line: { file: "MoodBoard/Redbubble Cover-01.png", wide: 5000 },
  code: { page: "/work/nexus", part: "main figure", scale: 6 },
  talos: { words: "TALOS", gap: 0.16, size: 900, ink: INK },
  building: { words: "BUILDING\nSOFTWARE", gap: 0.14, size: 420 },
  designing: { words: "DESIGNING\nEXPERIENCES", gap: 0.14, size: 420 },
  exploring: { words: "EXPLORING\nPOSSIBILITIES", gap: 0.14, size: 420 },
  name: { words: "MUHAMMAD ABDULLAH", gap: 0.2, size: 420, ink: INK },
  sun: { disc: 1600, ink: "#e5352b" },
  gate: { gate: 1000, ink: "#ededed" },
};
/** How much wider than tall each piece is. */
export const WIDE = {
  dossier: 2667 / 1602,
  akira: 4800 / 2463,
  line: 4,
  code: 2.02,
};

/* --- The shots ------------------------------------------------------------- */

/** An empty stage, and the film's own camera. */
export const stage = {
  hold: 1,
  clear: 1,
  gone: true,
  bare: true,
  room: 0,
  ring: 0,
  air: 0.4,
  blur: 0.6,
};
export const white = { ...stage, paper: 0.93 };
/** The flash of an impact. */
export const blaze = (b, on, fade = 3) =>
  b < on ? 0 : clamp((b - on) / 0.04) * Math.exp(-(b - on) * fade);
/** The view that shows a sheet as wide as the picture. */
export const fit = (wide, size = 1, room = 1.05) =>
  Math.max(1, wide / (16 / 9)) * size * room;

export const list = (count, make) =>
  Array.from({ length: count }, (_, i) => make(i));
export const grid = (cols, rows, make) =>
  list(cols * rows, (i) =>
    make((i % cols) - (cols - 1) / 2, Math.floor(i / cols), i),
  );

/** The tunnel: how far apart its marks are, and how each one is turned. */
const GAP = 0.72;
const TWIST = 0.36;

/** Where each tile of the poster is: scattered, on its way, in its place. */
const COLS = 10;
const ROWS = 5;
const LOCKS = [43.52, 43.76, 44.01];
function tiles(b) {
  const w = WIDE.akira;
  return grid(COLS, ROWS, (_, row, i) => {
    const col = i % COLS;
    const x = ((col + 0.5) / COLS - 0.5) * w;
    const y = 0.5 - (row + 0.5) / ROWS;
    const way = chance(i, 1) * Math.PI * 2;
    const far = 0.5 + chance(i, 2) * 0.9;
    const on = LOCKS[Math.floor(chance(i, 3) * 3)];
    const loose =
      1 - gather(clamp((b - (on - 0.55)) / 0.55)) + 0.06 * (b < on ? 1 : 0);
    // The clap shakes it, and the next two blow it apart, past the camera.
    const middle = Math.hypot(x, y);
    const shake =
      0.16 *
      snare(b - middle * 0.12, 5) *
      (b > 44.9 && b < 45.7 ? 1 : 0) *
      Math.cos(middle * 9);
    const burst = gather(clamp((b - 45.74 - middle * 0.08) / 0.62)) * 1.3;
    const out = b < 44.6 ? loose : 0;
    const spin = out * 2.6 + burst * 2.2;
    return {
      picture: "akira",
      at: [
        x + Math.cos(way) * far * out * 1.6 + x * burst * 1.2,
        y + Math.sin(way) * far * out + y * burst * 1.6,
        (chance(i, 4) - 0.35) * 2.2 * out + shake + burst * (2 + far),
      ],
      size: 1 / ROWS,
      part: [col / COLS, row / ROWS, 1 / COLS, 1 / ROWS],
      turned: [
        (chance(i, 5) - 0.5) * spin * 2,
        (chance(i, 6) - 0.5) * spin * 2,
        (chance(i, 7) - 0.5) * spin,
      ],
      // The light goes out as they fly apart: white paper rushing past the
      // lens would flash.
      tint: Array(3).fill(
        (0.55 + 0.45 * (1 - out)) * go(b, 45.76, 46.06, 1, 0.14, even),
      ),
    };
  });
}

/** Four details: from which beat, which piece, where on it, how close. */
const DETAILS = [
  { on: 46.26, piece: "dossier", at: [0.445, 0.575], view: 0.3, yaw: 0.7 },
  { on: 46.51, piece: "akira", at: [0.67, 0.5], view: 0.42, yaw: -0.75 },
  { on: 47.01, piece: "dossier", at: [0.87, 0.82], view: 0.28, yaw: 0.6 },
  { on: 47.26, piece: "akira", at: [0.36, 0.2], view: 0.42, yaw: -0.35 },
];

const CITY = 9;
const heads = (b) =>
  grid(11, 7, (x, z, i) => {
    const own = z === 0 && x === 0;
    const off = (z % 2) * 0.43;
    // The first one is alone, until the clap turns on the light.
    const light = own
      ? 0.55 + 0.45 * go(b, 56, 56.6, 0, 1)
      : go(b, 56.7 + z * 0.045, 57.05 + z * 0.05, 0, 1);
    // On the double kick they all look aside, then back at you.
    const late = Math.abs(x) * 0.014 + z * 0.012;
    const yaw = steps(
      b - late,
      [
        [0, 0],
        [57.51, -0.85],
        [57.76, 0.75],
        [58.1, 0],
      ],
      0.22,
    );
    return {
      show: "head",
      at: [x * 0.86 + off, 0, -z * 0.95],
      turned: [yaw, 0, 0],
      light: light * (own ? 1 : 0.95),
      signal: own ? 1.2 : 1.1 * light,
      fade: own || light > 0.001 ? 1 : 0,
      seed: i,
    };
  });

/** The five objects: who arrives with which hit, and where it then stands. */
export const FAMILY = [
  { on: 61.51, show: "head", at: [0, 0, 0], yaw: 0, size: 1 },
  { on: 61.84, show: "talos", at: [-1.02, 0.02, -0.2], yaw: 0.34, size: 0.88 },
  { on: 62.26, show: "server", at: [1.02, 0, -0.2], yaw: -0.34, size: 0.82 },
  { on: 62.51, show: "monogram", at: [-2.06, 0, -0.35], yaw: 0.4, size: 0.8 },
  { on: 63.26, show: "clock", at: [1.96, 0, -0.35], yaw: -0.4, size: 0.74 },
];

const NATURAL = () => 1;
/** A shot of the first film, or a part of one, as it was recorded. */
export const kept = (name, from, to) => ({
  ...first.shots.find((shot) => shot.name === name),
  from,
  to,
  kept: true,
});
/** Words that rush past: nearer than sharp, sharp, further. */
const card = (b, on, picture, side) => ({
  picture,
  at: [side * go(b, on, on + 0.75, 0.05, -0.05, even), 0, 0],
  size: 0.46,
});

export const shots = [
  kept("head", 0, 8),
  kept("shards", 8, 12),
  kept("threads", 12, 14),
  kept("seconds", 14, 16),
  kept("boot", 16, 25.5),
  {
    // The operator's own line, a third with each hit.
    name: "cards",
    scale: 2,
    from: 25.5,
    to: 27.76,
    path: "/work/nexus",
    bring: ["building", "designing", "exploring"],
    samples: () => 8,
    shot(b) {
      if (b < 26.26)
        return {
          ...stage,
          blur: 2.4,
          lens: 40,
          view: go(b, 25.5, 26.26, 1.35, 1.2, settle),
          cast: [
            card(b, 25.5, "building", 1),
            {
              show: "server",
              at: [0.1, 0, -1.1],
              size: 2.1,
              turned: [go(b, 25.5, 26.3, 0.9, 0.5, settle), -0.2, 0],
              open: go(b, 25.5, 26.2, 1.4, 0.3, settle),
              light: 0.26,
              signal: 1,
            },
          ],
        };
      if (b < 27)
        return {
          ...stage,
          blur: 2.4,
          lens: 40,
          view: go(b, 26.26, 27, 1.35, 1.2, settle),
          cast: [
            card(b, 26.26, "designing", -1),
            {
              show: "monogram",
              at: [0, 0, -1],
              size: 3,
              turned: [go(b, 26.26, 27, -1.1, -0.5, settle), 0.1, 0],
              light: 0.13,
              signal: 0.8,
            },
          ],
        };
      return {
        ...stage,
        blur: 2.4,
        lens: 40,
        view: go(b, 27, 27.76, 1.35, 1.2, settle),
        cast: [
          card(b, 27, "exploring", 1),
          {
            show: "head",
            at: [0, 0.02, -1.1],
            size: 2.3,
            turned: [go(b, 27, 27.8, 1.3, 0.9, settle), 0.1, 0],
            // Still only its contour lines.
            age: go(b, 27, 27.8, 0.7, 1.5, even),
            light: 0.4,
          },
        ],
      };
    },
  },
  kept("boot", 27.76, 31.4),
  kept("talos", 31.4, 33.76),
  {
    name: "tunnel",
    scale: 2,
    from: 33.76,
    to: 36,
    path: "/work/project-talos",
    bring: ["gate"],
    samples: (b) => (b > 35.4 ? 18 : 10),
    shot(b) {
      // Where the camera is. It passes a mark on every hit.
      const end = -3.35 * GAP;
      const z = keys(b, [
        [33.76, 0.84],
        [34.45, 0.58],
        [35.01, 0],
        [35.51, -GAP],
        [35.76, -2 * GAP],
        [36.01, end],
      ]);
      const lens = 74;
      const far = 1.15;
      return {
        ...stage,
        air: 0.5,
        lens,
        view: 2 * far * Math.tan((lens * Math.PI) / 360),
        aim: [0, 0.14, z - far],
        roll: -z * 0.34 + 0.4,
        near: 0.6,
        cast: [
          // The light at its end is the white room.
          {
            picture: "gate",
            at: [0, 0.12, end - 0.13],
            size: 0.62 + go(b, 35.7, 36, 0, 0.9, gather),
            turned: [0, 0, 3 * TWIST],
          },
          ...list(4, (i) => {
            // Bright metal rushing by again and again would flash: a mark
            // has gone dark by the time it passes.
            const away = z + i * GAP;
            const calm = glide(clamp((away - 0.34) / 0.6));
            return {
              show: "talos",
              at: [0, 0, -i * GAP],
              turned: [0, 0, i * TWIST],
              light: 0.02 + (0.74 + 0.2 * snare(b, 5)) * calm,
              signal: 1.5 * calm,
            };
          }),
        ],
      };
    },
  },
  {
    name: "white",
    scale: 2,
    from: 36,
    to: 38.5,
    path: "/work/project-talos",
    bring: ["talos"],
    samples: () => 10,
    shot(b) {
      const quick = 0.26;
      const drift = b - 36;
      return {
        ...white,
        lens: 30,
        blur: 0.2,
        view: steps(
          b,
          [
            [36, 1.7],
            [36, 1.36],
            [37.51, 1.06],
            [37.76, 0.72],
          ],
          0.5,
        ),
        aim: [
          steps(
            b,
            [
              [36, 0],
              [37.51, 0],
              [37.76, 0.16],
            ],
            quick,
          ),
          steps(
            b,
            [
              [36, 0],
              [37.76, 0.14],
            ],
            quick,
          ),
          0,
        ],
        yaw: drift * 0.05,
        cast: [
          {
            picture: "talos",
            at: [0.06 * drift - 0.05, 0, -0.75],
            size: steps(
              b,
              [
                [36, 0.56],
                [37.51, 0.74],
                [37.76, 0.95],
              ],
              quick,
            ),
          },
          {
            show: "talos",
            turned: [
              steps(
                b,
                [
                  [36, 1.5],
                  [36, 0.5],
                  [37.01, 0.36],
                  [37.51, -0.62],
                  [37.76, 0.86],
                ],
                0.34,
              ) +
                drift * 0.16,
              0.1,
              steps(
                b,
                [
                  [36, 0],
                  [37.51, -0.12],
                  [37.76, 0.16],
                ],
                quick,
              ),
            ],
            open:
              go(b, 36, 36.5, 1.1, 0, settle) +
              0.24 * snare(b, 3.5) +
              0.1 * kick(b, 5) * (b > 37 ? 1 : 0),
          },
        ],
      };
    },
  },
  kept("talos", 38.5, 40),
  {
    // Two of its pieces, hung in the dark.
    name: "gallery",
    scale: 2.5,
    from: 40,
    to: 43,
    path: "/work/project-talos",
    bring: ["dossier", "line"],
    samples: (b) => (b < 40.5 || (b > 41.1 && b < 41.9) ? 14 : 6),
    shot(b) {
      const to = go(b, 41.14, 41.6, 0, 1);
      const line = { at: [3.1, 0.1, -1.3], turned: [-0.95, 0, 0], size: 0.62 };
      // Along the banner, from its mark to its line.
      const u = go(b, 41.8, 42.9, 0, 1);
      const along = mix(0, 0.17, u) * WIDE.line * line.size;
      return {
        ...stage,
        air: 0.5,
        lens: 34,
        blur: 0.5 + 0.5 * u,
        view: mix(
          go(b, 40, 41, 1.32, 1.06, settle) - (b - 40) * 0.012,
          fit(WIDE.line, line.size, 1.05) * mix(1, 0.44, u),
          to,
        ),
        yaw: mix(
          go(b, 40, 40.8, 1.3, 0.05, settle) - (b - 40.8) * 0.07,
          -0.95 + go(b, 41.5, 43, 0.14, -0.42),
          to,
        ),
        pitch: mix(go(b, 40, 40.8, 0.25, 0, settle), 0.1 * u, to),
        roll: Math.sin(Math.PI * to) * 0.12 + 0.05 * u,
        aim: [
          (line.at[0] + along * Math.cos(-0.95)) * to,
          line.at[1] * to,
          (line.at[2] - along * Math.sin(-0.95)) * to,
        ],
        cast: [{ picture: "dossier" }, { picture: "line", ...line }],
      };
    },
  },
  {
    name: "tiles",
    scale: 2.5,
    from: 43,
    to: 46.26,
    path: "/work/project-talos",
    bring: ["akira"],
    samples: (b) => (b < 44.1 || b > 45.7 ? 10 : 6),
    shot: (b) => ({
      ...stage,
      air: 0.35,
      lens: 38,
      blur: 0.7,
      view:
        fit(WIDE.akira) *
        go(b, 43, 44.01, 1.5, 1, gather) *
        go(b, 44.01, 45.6, 1.02, 0.985, even),
      yaw: go(b, 43, 44.3, 0.75, 0.07) - go(b, 44.3, 46, 0, 0.12, even),
      pitch: go(b, 43, 44.3, -0.3, 0),
      roll: go(b, 43, 44.01, 0.2, 0),
      cast: tiles(b),
    }),
  },
  {
    name: "details",
    scale: 2.5,
    from: 46.26,
    to: 48,
    path: "/work/project-talos",
    bring: ["dossier", "akira", "line"],
    samples: () => 6,
    shot(b) {
      const one = DETAILS.findLast(({ on }) => on <= b + 1e-3) ?? DETAILS[0];
      const age = b - one.on;
      const [x, y] = one.at;
      const last = one.on > 47.2;
      return {
        ...stage,
        air: 0,
        lens: 40,
        blur: 1.6,
        view:
          one.view *
          (1.12 - 0.12 * settle(clamp(age / 0.4)) - age * 0.05) *
          (last ? go(b, 47.6, 48, 1, 0.55, gather) : 1),
        yaw: one.yaw * (1 - age * (last ? 0.55 : 0.35)),
        pitch: 0.16,
        roll: one.yaw * -0.14,
        aim: [(x - 0.5) * WIDE[one.piece], 0.5 - y, 0],
        cast: [{ picture: one.piece }],
      };
    },
  },
  {
    name: "tower",
    scale: 2,
    from: 48,
    to: 50,
    path: "/work/nexus",
    samples: (b) => (b < 48.4 || b > 49.45 ? 24 : 12),
    shot(b) {
      const open =
        go(b, 48, 48.7, 1.6, 0.22, settle) +
        steps(
          b,
          [
            [48, 0],
            [49.51, 0.28],
            [49.76, 0.7],
          ],
          0.3,
        ) +
        0.12 * snare(b, 4);
      const step = 0.86 + open * 0.42;
      return {
        ...stage,
        air: 0.7,
        lens: 52,
        blur: 0.7,
        view: go(b, 48, 48.8, 1.9, 1.15, settle),
        yaw: keys(b, [
          [48, 0.1],
          [49, 0.75],
          [50, 2.0],
        ]),
        pitch: keys(b, [
          [48, 0.55],
          [49.2, 0],
          [50, -0.62],
        ]),
        roll: go(b, 48, 50, -0.16, 0.12),
        aim: [
          0,
          keys(b, [
            [48, 0.95],
            [48.6, 0.5],
            [49.5, 0.12],
            [50, -0.5],
          ]),
          0,
        ],
        cast: list(9, (i) => ({
          show: "server",
          at: [0, (i - 4) * step, 0],
          turned: [(i - 4) * 0.05 * (1 + open), 0, 0],
          open,
          light: 0.52 + 0.16 * kick(b, 5),
          signal: 1.4 + 1.2 * snare(b),
        })),
      };
    },
  },
  {
    name: "city",
    scale: 2,
    from: 50,
    to: 52,
    path: "/work/nexus",
    samples: () => 6,
    shot: (b) => ({
      ...stage,
      air: 0.15,
      lens: 13,
      blur: 0,
      near: 0,
      view: go(b, 50, 51.4, 6.2, 5, settle) * go(b, 51.4, 52, 1, 0.42, gather),
      yaw: 0.785 + go(b, 50, 52, -0.16, 0.12, even),
      pitch: -0.62,
      cast: grid(CITY, CITY, (x, row, i) => {
        const z = row - (CITY - 1) / 2;
        const far = Math.hypot(x, z);
        // The clap runs through it as a wave.
        const wave = (on, tall) => {
          const age = b - on - far * 0.085;
          return age < 0 ? 0 : tall * Math.exp(-age * 6) * Math.sin(age * 15);
        };
        const lit = lamp(b, 50 + far * 0.05 + chance(i) * 0.08);
        return {
          show: "server",
          at: [x * 1.32, wave(51.01, 0.62) + wave(50, 0.3), z * 1.32],
          open: 0.06 + Math.max(0, wave(51.01, 0.5)),
          light:
            (0.06 + 0.38 * lit) * (1 - far * 0.09) +
            0.3 * Math.max(0, wave(51.01, 1)),
          signal: 0.6 + 2.4 * Math.max(0, wave(51.01, 1.2)),
        };
      }),
    }),
  },
  kept("nexus", 52, 53.4),
  {
    name: "code",
    scale: 2.5,
    from: 53.4,
    to: 56,
    path: "/work/nexus",
    bring: ["code"],
    samples: () => 8,
    shot(b) {
      // Each line of the code it stops at: how far down it is.
      const at = { get: 0.205, ok: 0.488, body: 0.772 };
      const line = (v) => 0.5 - v;
      const quick = 0.3;
      const y = steps(
        b,
        [
          [53.4, line(at.get)],
          [54.4, line(at.ok)],
          [55.16, line(at.body)],
        ],
        quick,
        glide,
      );
      const flat = go(b, 55.16, 55.7, 0, 1);
      const on = steps(
        b,
        [
          [53.4, 0],
          [54.4, 1],
          [55.16, 2],
        ],
        0.01,
        even,
      );
      const bar = [at.get, at.ok, at.body][Math.round(on)];
      const since = [53.51, 54.51, 55.26][Math.round(on)];
      const long = [0.36, 0.25, 0.66][Math.round(on)];
      return {
        ...stage,
        air: 0.3,
        lens: 46,
        blur: 1.1,
        view: keys(b, [
          [53.4, 0.34],
          [54.4, 0.3],
          [55.2, 0.34],
          [55.8, 0.8],
        ]),
        yaw: mix(
          keys(b, [
            [53.4, 1.12],
            [55.2, 0.86],
          ]),
          0,
          flat,
        ),
        pitch: mix(-0.2, 0, flat),
        roll: mix(0.1, 0, flat),
        aim: [
          keys(b, [
            [53.4, -0.86],
            [54.3, -0.55],
            [54.6, -0.75],
            [55.2, -0.5],
            [55.8, -0.21],
          ]),
          y,
          0,
        ],
        cast: [
          { picture: "code" },
          // The line the beat is on.
          {
            at: [
              -0.5 * WIDE.code + 0.14 + (long * WIDE.code) / 2,
              line(bar) - 0.036,
              0.002,
            ],
            size: 0.004,
            wide:
              ((long * WIDE.code) / 0.004) *
              Math.max(0.001, settle(clamp((b - since + 0.06) / 0.3))),
            tint: [0.94, 0.2, 0.16],
            over: 0.01,
          },
        ],
      };
    },
  },
  {
    name: "army",
    scale: 2,
    from: 56,
    to: 58.5,
    path: "/",
    samples: (b) => (b > 57.4 && b < 58.2 ? 8 : 5),
    shot: (b) => ({
      ...stage,
      air: 0.35,
      lens: 24,
      blur: 0.7,
      view: keys(b, [
        [56, 0.5],
        [56.7, 0.66],
        [57.4, 1.6],
        [58.5, 2.3],
      ]),
      pitch: keys(b, [
        [56, 0.05],
        [56.8, 0],
        [57.5, -0.16],
        [58.5, -0.3],
      ]),
      yaw: keys(b, [
        [56, -0.12],
        [58.5, 0.1],
      ]),
      aim: [
        0,
        keys(b, [
          [56, 0.02],
          [58.5, -0.05],
        ]),
        0,
      ],
      cast: heads(b),
    }),
  },
  {
    // The archive as it is: point at a file, and its object is there.
    name: "files",
    from: 58.5,
    to: 59.76,
    path: "/work",
    words: () => 1,
    samples: () => 8,
    files: [
      [57, "the-dossier"],
      [58.5, "nexus"],
      [59.02, "project-talos"],
      [59.4, "the-dossier"],
    ],
    shot(b) {
      const since = Math.max(
        ...this.files.map(([on]) => on).filter((on) => on <= b),
      );
      const flash = blaze(b, since, 4);
      return {
        hold: 0,
        age: go(b, since, since + 0.45, 1.7, 4.2, settle),
        turned: [go(b, since, since + 0.45, -1.1, 0, settle), 0],
        light: 1 + 0.6 * flash,
        ring: 1 + 1.2 * flash,
        room: 1 + 0.6 * flash,
      };
    },
  },
  {
    name: "sun",
    scale: 2,
    from: 59.76,
    to: 61.5,
    path: "/",
    bring: ["sun"],
    samples: () => 5,
    shot: (b) => ({
      ...stage,
      air: 0,
      lens: 22,
      blur: 0.25,
      view: go(b, 59.76, 61.5, 1.62, 1.36, even),
      pitch: go(b, 59.76, 61.5, 0.12, 0.05, even),
      cast: [
        {
          picture: "sun",
          at: [0, go(b, 59.76, 60.4, -0.4, 0.1, settle), -1.6],
          size: go(b, 59.76, 60.3, 1.3, 1.78, settle) * (1 + 0.03 * kick(b, 6)),
        },
        {
          show: "head",
          at: [0, -0.06, 0],
          turned: [
            steps(
              b,
              [
                [59, 0.95],
                [61.01, 0.3],
              ],
              0.7,
            ) -
              (b - 59.76) * 0.12,
            0.02,
            0,
          ],
          sway: [go(b, 59.76, 61.5, -3, 2, even), 0, 0],
          light: 0.25 + 0.8 * lamp(b, 60.01) + 0.4 * snare(b),
          signal: 1.3,
        },
      ],
    }),
  },
  {
    name: "family",
    scale: 2,
    from: 61.5,
    to: 63.9,
    path: "/",
    // (While the camera leaps back, fewer would show as steps.)
    samples: (b) =>
      FAMILY.some(({ on }) => b > on - 0.13 && b < on + 0.26) ? 26 : 8,
    shot: (b) => ({
      ...stage,
      air: 0.8,
      lens: 34,
      blur: 0.35,
      view: steps(
        b,
        [
          [61.5, 0.95],
          [61.5, 1.12],
          [61.84, 1.5],
          [62.51, 2.35],
          [63.26, 2.86],
        ],
        0.42,
      ),
      yaw: go(b, 61.5, 63.9, -0.2, 0.08),
      pitch: go(b, 61.5, 63.9, 0.06, -0.06),
      aim: [
        steps(
          b,
          [
            [61.5, 0],
            [61.84, -0.45],
            [62.26, 0],
          ],
          0.4,
        ),
        0,
        -0.2,
      ],
      cast: FAMILY.filter(({ on }) => b >= on - 0.12).map(
        ({ on, show, at, yaw, size }) => {
          const come = go(b, on - 0.12, on + 0.34, 0, 1, settle);
          return {
            show,
            at: [at[0], at[1], at[2] + (1 - come) * 1.6],
            size,
            turned: [yaw + (1 - come) * 1.5 * (at[0] < 0 ? -1 : 1), 0, 0],
            open: show === "head" ? 0 : (1 - come) * 1.4 + 0.12 * snare(b, 4),
            fade: clamp((b - on + 0.12) / 0.06),
            light: 1 + 1.2 * blaze(b, on, 4),
            signal: 1.3,
            now: PICTURE.epoch,
          };
        },
      ),
    }),
  },
  kept("archive", 63.9, 69.4),
  {
    // Through the A's open middle, down to its red line.
    name: "initials",
    scale: 2,
    from: 69.4,
    to: 72,
    path: "/about",
    samples: (b) => (b > 71 ? 12 : 6),
    shot(b) {
      const near = go(b, 70.6, 72, 0, 1, gather);
      return {
        ...stage,
        air: 0.7 * (1 - near),
        // (Narrower as it nears: it must not run into the letters.)
        lens: mix(44, 13, near),
        blur: 0.8,
        view: go(b, 69.4, 71, 1.0, 0.72) * 0.042 ** near,
        yaw: go(b, 69.4, 71.6, -1.15, 0),
        pitch: go(b, 69.4, 71.6, 0.3, 0),
        aim: [
          go(b, 69.4, 71.4, -0.25, 0.29),
          go(b, 69.4, 71.4, 0.04, -0.2),
          go(b, 69.4, 71.4, 0, 0.06),
        ],
        cast: [
          {
            show: "monogram",
            light: 0.5 + 0.5 * snare(b, 2.5) + 0.3 * (1 - near),
            signal: 1.2 + near,
          },
        ],
      };
    },
  },
  {
    // The line is a hand of the clock. Low over its face, past the hours.
    name: "dial",
    scale: 2,
    from: 72,
    to: 75,
    path: "/contact",
    samples: () => 14,
    shot(b) {
      const now =
        PICTURE.epoch +
        1000 * go(b, 72, 75, 5, 92, (u) => u * u * (1.6 - 0.6 * u));
      const low = go(b, 72.5, 73.6, 0, 1);
      return {
        ...stage,
        air: 0.25,
        lens: mix(13, 46, low),
        blur: 1.3,
        view:
          0.03 *
          (0.5 / 0.03) ** go(b, 72, 73.3, 0, 1) *
          go(b, 73.4, 75, 1, 0.8),
        yaw: go(b, 72.5, 75, 0, -0.9),
        pitch: go(b, 72.2, 73.8, 0, 1.12),
        aim: [go(b, 72, 72.6, 0.14, 0.004), go(b, 72.6, 73.8, 0, 0.05), 0.07],
        cast: [
          {
            show: "clock",
            now,
            light: go(b, 72, 73, 0.1, 0.85) + 0.3 * snare(b),
            signal: 1.6,
          },
        ],
      };
    },
  },
  kept("clock", 75, 80),
  kept("name", 80, 81.5),
  {
    // The room is white once more, for the name.
    name: "end",
    scale: 2,
    from: 81.5,
    to: 84,
    path: "/about",
    bring: ["name"],
    samples: () => 8,
    shot(b) {
      return {
        ...white,
        lens: 30,
        blur: 0.1,
        view: steps(
          b,
          [
            [81.5, 1.4],
            [81.5, 1.7],
            [81.76, 1.9],
          ],
          0.5,
        ),
        yaw: go(b, 81.5, 84, 0.1, -0.04),
        cast: [
          {
            show: "monogram",
            at: [0, 0.16, 0],
            turned: [
              steps(
                b,
                [
                  [81.5, -1.4],
                  [81.5, -0.6],
                  [81.76, 0.3],
                ],
                0.45,
              ),
              0.06,
              0,
            ],
            open: go(b, 81.5, 82, 1.2, 0, settle),
          },
          {
            picture: "name",
            at: [0, -0.56, 0],
            size: 0.17,
            fade: go(b, 81.76, 81.9, 0, 1),
          },
        ],
      };
    },
  },
].map((one) => ({ pace: NATURAL, words: () => 0, samples: () => 4, ...one }));

/* --- The second camera ----------------------------------------------------- */

/** A page of the site locks in the way its headings do: in slices. */
const slice = (b) =>
  Math.max(
    ...[38.5, 52, 58.5, 63.9, 75, 80].map((on) =>
      b < on || b > on + 0.2 ? 0 : 1 - settle((b - on) / 0.2),
    ),
  );
export const camera = (b) => ({ slice: slice(b), ...move(b) });

function move(b) {
  const shot = shots.findLast(({ from }) => from <= b + 1e-6);
  if (shot.kept) {
    const seen = first.camera(b);
    if (shot.name === "boot" && b > 27) return seen;
    if (shot.name === "talos" && b > 38) {
      // From a letter of its name back to the whole page.
      const u = go(b, 38.5, 39.35, 0, 1, settle);
      return {
        ...{ x: mix(0.2, 0.5, u), y: mix(0.33, 0.5, u), roll: 0 },
        ...{ zoom: 3 * (1.01 / 3) ** u * (1 + 0.02 * snare(b)) },
        ...{ bars: 0, level: 1 },
      };
    }
    if (shot.name === "nexus") {
      const u = go(b, 52, 52.5, 0, 1, settle);
      return {
        ...{ x: mix(0.75, 0.4, u), y: mix(0.5, 0.4, u), roll: 0 },
        ...{ zoom: mix(2.1, 1.26, u) * go(b, 52.4, 53.4, 1, 1.06, even) },
        ...{ bars: 0, level: 1 },
      };
    }
    if (shot.name === "clock" && b < 78) {
      // From the clock's face back to the page it is on.
      const u = go(b, 75, 76.9, 0, 1);
      return {
        ...{ x: mix(0.727, 0.5, u), y: mix(0.49, 0.5, u), roll: 0 },
        ...{ zoom: 2.3 * (first.camera(78).zoom / 2.3) ** u },
        ...{ bars: seen.bars, level: 1 },
      };
    }
    return seen;
  }
  const loud = b < 64 ? 0.7 : 0.4;
  const strike = kick(b, 7);
  const roll =
    0.0016 * loud * hand(b * 1.6, 1) +
    0.0036 * loud * strike * Math.sin(b * 23);
  const zoom = (1.012 + 0.016 * strike) * (1 + Math.abs(roll) * 1.9);
  const end = b > 83.76 ? 0 : 1;
  return { x: 0.5, y: 0.5, zoom, roll, bars: 0, level: end };
}
