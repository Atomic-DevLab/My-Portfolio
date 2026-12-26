/*
  The third storyboard to the same song (D43): the second one, with time to
  look. That one had a new picture every second after the drop, and nobody
  could read it. Here a thing stays until it has been understood, and it is
  the light, the lens and the pieces themselves that answer the drums.

     0 - 34   as in the first film: the dark, the boot, the profile, the
              red light, and the mark slams shut
    34 - 37   into the mark, and the mark inside it, and the next
    37 - 40   a white room: TALOS
    40 - 46   the dossier: all of it, then the face
    46 - 50   AKIRA flies together, and stays
    50 - 53   its tiles turn over: Talos MK-1
    53 - 56   and again: the same mat, on a desk
    56 - 59   Nexus, a tower of servers
    59 - 61   its page
    61 - 69   the archive, and the long flight to About
    69 - 74   through the initials, along their red line, to a clock
    74 - 80   Contact; the clock stands still, and it is silent
    80 - 84   the last hit: the profile

  Every work has its name in the same place, for as long as it is there.
*/
import { existsSync } from "node:fs";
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
  mix,
  settle,
  snare,
  steps,
} from "./curves.mjs";
import * as first from "./song.mjs";
import {
  pictures as before,
  camera as second,
  shots as others,
  grid,
  kept,
  list,
  stage,
  white,
} from "./song2.mjs";

export { sound } from "./song.mjs";
export const { PICTURE } = first;
export const folder = ".verify/film/song3";

/* --- What hangs in the space ---------------------------------------------- */
const art = (name) => ({ file: `.verify/film/art/${name}.png` });
export const pictures = {
  talos: before.talos,
  gate: before.gate,
  dossier: { ...art("dossier"), wide: 6400 },
  akira: { ...art("akira"), wide: 5600 },
  mk1: { ...art("mk1"), wide: 5600 },
  desk: { ...art("desk"), wide: 5200 },
};
if (!existsSync(pictures.desk.file)) throw new Error("The artwork is missing.");

/** How much wider than tall: the dossier, the mats, the photograph. */
const DOSSIER = 6400 / 3126;
const MAT = 5600 / 2933;
const DESK = 5200 / 4161;

/** A sheet stands a little high: its name has the black below it. */
const LOW = -0.068;
/** The view that shows it `much` of the picture wide. */
const across = (wide, much) => wide / (much * (16 / 9));

/* --- The dossier ----------------------------------------------------------- */
/** Its parts light up with the drums: the portrait, then around it. */
const LIT = [
  { on: 40.01, own: (x, y) => x > 2 && x < 7 && y > 1 && y < 5 },
  { on: 40.76, own: (x) => x <= 2 },
  { on: 41.01, own: (x) => x >= 7 },
  { on: 41.51, own: () => true },
];
const dossier = (b) =>
  grid(10, 6, (_, y, i) => {
    const x = i % 10;
    const { on } = LIT.find(({ own }) => own(x, y));
    const light =
      0.16 * go(b, 40, 40.3, 0, 1) + 0.84 * go(b, on, on + 0.3, 0, 1);
    return {
      picture: "dossier",
      at: [((x + 0.5) / 10 - 0.5) * DOSSIER, 0.5 - (y + 0.5) / 6, 0],
      // (A hair larger than its place: no seam may show.)
      size: 1 / 6 + 0.0004,
      part: [x / 10, y / 6, 1 / 10, 1 / 6],
      wide: (DOSSIER / 10 + 0.0004) / (1 / 6 + 0.0004),
      tint: Array(3).fill(light * (1 + 0.1 * kick(b, 5))),
    };
  });

/* --- The board: three works on one set of tiles ---------------------------- */
const COLS = 12;
const ROWS = 6;
const LOCKS = [46.51, 47.01, 47.26];
/** When a tile turns over to the next work: from the left, then from below. */
const TURNS = [
  { on: 50.01, late: (x) => x * 0.55, to: "mk1", axis: 0 },
  { on: 53.01, late: (x, y) => (1 - y) * 0.45, to: "desk", axis: 1 },
];
const TURN = 0.5;
/** Which part of the photograph is seen: slowly closer. */
function desk(b) {
  const w = go(b, 53, 56.2, 1, 0.86, even);
  const h = (w * DESK) / MAT;
  return [0.55 * (1 - w), go(b, 53, 56.2, 0.17, 0.235, even), w, h];
}
function board(b) {
  return grid(COLS, ROWS, (_, row, i) => {
    const [u, v] = [(i % COLS) / COLS, row / ROWS];
    const x = (u + 0.5 / COLS - 0.5) * MAT;
    const y = 0.5 - (v + 0.5 / ROWS);
    // Flying in: from further away the later it locks.
    const on = LOCKS[Math.floor(chance(i, 3) * 3)];
    const out = b >= on ? 0 : 1 - gather(clamp((b - (on - 0.62)) / 0.62));
    const way = chance(i, 1) * Math.PI * 2;
    const far = 0.5 + chance(i, 2) * 0.9;
    // Turned over: the next work is on its back.
    let picture = "akira";
    const turned = [
      (chance(i, 5) - 0.5) * out * 5,
      (chance(i, 6) - 0.5) * out * 5,
      (chance(i, 7) - 0.5) * out * 2.6,
    ];
    let lift = 0;
    for (const { on: at, late, to, axis } of TURNS) {
      const t = glide(clamp((b - at - late(u, v)) / TURN));
      if (t <= 0) break;
      if (t > 0.5) picture = to;
      if (t < 1) turned[axis] = (t > 0.5 ? t - 1 : t) * Math.PI;
      lift = Math.sin(t * Math.PI) * 0.16;
    }
    const crop = picture === "desk" ? desk(b) : [0, 0, 1, 1];
    const wait = b < 45.9 ? 0 : go(b, 45.95, 46.3, 0, 1);
    return {
      picture,
      at: [
        x + Math.cos(way) * far * out * 1.6,
        y + Math.sin(way) * far * out,
        (chance(i, 4) - 0.35) * 2.2 * out + lift,
      ],
      size: 1 / ROWS + 0.0004,
      wide: (MAT / COLS + 0.0004) / (1 / ROWS + 0.0004),
      part: [
        crop[0] + u * crop[2],
        crop[1] + v * crop[3],
        crop[2] / COLS,
        crop[3] / ROWS,
      ],
      turned,
      tint: Array(3).fill(
        wait *
          // In the dark until it is nearly in its place: or they would flash.
          (0.18 + 0.82 * (1 - out) ** 6) *
          (1 - lift * 2.2) *
          (picture === "akira" ? 0.94 : 1.04) *
          go(b, 55.7, 56, 1, 0, even),
      ),
    };
  });
}

/* --- The shots ------------------------------------------------------------- */
const GAP = 0.72;
const TWIST = 0.36;
const from2 = (name, from, to) => ({
  ...others.find((shot) => shot.name === name),
  from,
  to,
  kept: "song2",
});
const the = (name) => first.shots.find((shot) => shot.name === name);

export const shots = [
  kept("head", 0, 8),
  kept("shards", 8, 12),
  kept("threads", 12, 14),
  kept("seconds", 14, 16),
  kept("boot", 16, 31.4),
  kept("talos", 31.4, 33.76),
  {
    name: "tunnel",
    scale: 2,
    from: 33.76,
    to: 37.51,
    path: "/work/project-talos",
    bring: ["gate"],
    samples: (b) => (b > 36.9 ? 18 : 8),
    shot(b) {
      const end = -3.35 * GAP;
      const z = keys(b, [
        [33.76, 0.84],
        [34.45, 0.56],
        [35.51, 0],
        [36.01, -0.62 * GAP],
        [37.01, -2 * GAP],
        [37.52, end],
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
          {
            picture: "gate",
            at: [0, 0.12, end - 0.13],
            size: 0.62 + go(b, 37.2, 37.5, 0, 0.9, gather),
            turned: [0, 0, 3 * TWIST],
          },
          ...list(4, (i) => {
            // Bright metal rushing by would flash: it goes dark in time.
            const calm = glide(clamp((z + i * GAP - 0.34) / 0.6));
            return {
              show: "talos",
              at: [0, 0, -i * GAP],
              turned: [0, 0, i * TWIST],
              light: 0.02 + (0.74 + 0.24 * snare(b, 5) + 0.2 * kick(b)) * calm,
              signal: 1.5 * calm,
            };
          }),
        ],
      };
    },
  },
  {
    // One word, one mark, and time to read them.
    name: "white",
    scale: 2,
    from: 37.51,
    to: 40,
    path: "/work/project-talos",
    bring: ["talos"],
    samples: () => 8,
    shot: (b) => ({
      ...white,
      lens: 30,
      blur: 0.2,
      view:
        go(b, 37.51, 38.1, 1.75, 1.34, settle) * go(b, 38, 40, 1, 0.95, even),
      aim: [0, 0, 0],
      yaw: (b - 38.7) * 0.05,
      cast: [
        {
          picture: "talos",
          at: [0.03 * (b - 38.7), 0, -0.75],
          size: 0.56,
        },
        {
          show: "talos",
          turned: [
            go(b, 37.51, 38.2, 1.5, 0.42, settle) - (b - 38) * 0.3,
            0.1,
            0,
          ],
          open:
            go(b, 37.51, 38.1, 1.1, 0, settle) +
            0.16 * kick(b, 4) * (b > 38.4 ? 1 : 0),
        },
      ],
    }),
  },
  {
    name: "dossier",
    scale: 2.5,
    from: 40,
    to: 46,
    path: "/work/project-talos",
    bring: ["dossier"],
    samples: (b) => (b > 43 && b < 44.4 ? 8 : 5),
    shot(b) {
      // All of it for three beats; then to the face, and there it stays.
      const near = go(b, 43.01, 44.4, 0, 1, glide);
      return {
        ...stage,
        air: 0.3,
        lens: 34,
        blur: 0.5,
        view:
          across(DOSSIER, 0.905) *
          go(b, 40, 41.2, 1.12, 1, settle) *
          go(b, 41, 43.2, 1, 0.975, even) *
          mix(1, 0.5, near) *
          go(b, 44.2, 46, 1, 0.92, even),
        yaw: go(b, 40, 41.4, 0.3, 0.05, settle) + mix(0, 0.13, near),
        pitch: go(b, 40, 41.4, -0.1, 0, settle),
        aim: [mix(0, -0.012 * DOSSIER, near), mix(LOW, -0.12, near), 0],
        cast: dossier(b),
      };
    },
  },
  {
    name: "board",
    scale: 2.5,
    from: 46,
    to: 56,
    path: "/work/project-talos",
    bring: ["akira", "mk1", "desk"],
    samples: (b) =>
      b < 47.4 || (b > 50 && b < 51.2) || (b > 53 && b < 54.1) ? 9 : 4,
    shot: (b) => ({
      ...stage,
      air: 0.3,
      lens: 34,
      blur: 0.5,
      view:
        across(MAT, 0.845) *
        go(b, 46, 47.26, 1.35, 1, gather) *
        // Slowly closer to each of them, and back as it turns.
        (1 -
          0.035 * go(b, 47.3, 50, 0, 1, even) +
          0.035 * go(b, 50, 51, 0, 1)) *
        (1 - 0.03 * go(b, 50.8, 53, 0, 1, even) + 0.03 * go(b, 53, 54, 0, 1)),
      yaw:
        go(b, 46, 47.3, 0.6, 0.05) -
        go(b, 47.3, 50.2, 0, 0.1, even) +
        go(b, 50.2, 53.2, 0, 0.1, even) -
        go(b, 53.2, 56, 0, 0.05, even),
      pitch: go(b, 46, 47.3, -0.25, 0),
      roll: go(b, 46, 47.26, 0.14, 0),
      aim: [0, LOW, 0],
      cast: board(b),
    }),
  },
  {
    name: "tower",
    scale: 2,
    from: 56,
    to: 59,
    path: "/work/nexus",
    samples: (b) => (b < 56.5 ? 18 : 9),
    shot(b) {
      const open =
        go(b, 56, 56.8, 1.3, 0.18, settle) +
        steps(
          b,
          [
            [56, 0],
            [57.51, 0.24],
            [57.76, 0.5],
          ],
          0.35,
        ) +
        0.08 * snare(b, 4);
      const step = 0.86 + open * 0.42;
      return {
        ...stage,
        air: 0.7,
        lens: 44,
        blur: 0.6,
        view: go(b, 56, 57, 2.1, 1.7, settle),
        yaw: go(b, 56, 59, 0.12, 0.95, even),
        pitch: go(b, 56, 59, 0.34, -0.12),
        // It stands to the right: its name is on the left.
        aim: [-0.42, go(b, 56, 59, 0.5, -0.12), 0],
        roll: go(b, 56, 59, -0.05, 0.04, even),
        cast: list(9, (i) => ({
          show: "server",
          at: [0, (i - 4) * step, 0],
          turned: [(i - 4) * 0.04 * (1 + open), 0, 0],
          open,
          light: 0.52 + 0.16 * kick(b, 5),
          signal: 1.4 + 1.2 * snare(b),
        })),
      };
    },
  },
  {
    ...the("nexus"),
    from: 59,
    to: 61.5,
    scroll: undefined,
    words: () => 1,
    pointer: (b) => [go(b, 59, 61.5, 0.72, 0.64), 0.5],
  },
  kept("archive", 61.5, 69.4),
  from2("initials", 69.4, 72),
  from2("dial", 72, 74),
  {
    ...the("clock"),
    from: 74,
    to: 80,
    words: (b) => 1 - go(b, 76.7, 77.05, 0, 1),
    shot(b) {
      const shot = the("clock").shot.call(this, Math.max(b, 75.4));
      const out = go(b, 78.6, 79.85, 1, 0, (u) => 1 - (1 - u) ** 2);
      return {
        ...shot,
        light: (1 + 0.2 * snare(b)) * out,
        signal: 0.25 + 0.75 * out,
        ring: (1 + 0.7 * snare(b)) * out * out,
        room: go(b, 76.7, 77.2, 1, 0.25) * out * out,
      };
    },
  },
  kept("name", 80, 84),
].map((one) => ({
  pace: () => 1,
  words: () => 0,
  samples: () => 4,
  ...one,
}));

/* --- The second camera ----------------------------------------------------- */
/** A page of the site locks in the way its headings do: in slices. */
const slice = (b) =>
  Math.max(
    ...[59, 63.9, 74, 80].map((on) =>
      b < on || b > on + 0.2 ? 0 : 1 - settle((b - on) / 0.2),
    ),
  );
export const camera = (b) => ({ slice: slice(b), ...move(b) });

function move(b) {
  if (b < 33.76 || (b >= 61.5 && b < 69.4)) return first.camera(b);
  if (b >= 80)
    // The profile stays until the song has left.
    return { ...first.camera(b), level: go(b, 83.1, 83.9, 1, 0) };
  if (b >= 69.4 && b < 74) return second(b);
  const strike = kick(b, 7);
  const roll =
    0.0014 * hand(b * 1.6, 1) * 0.6 + 0.0016 * strike * Math.sin(b * 23);
  const zoom =
    (1.01 + 0.012 * strike + 0.007 * snare(b)) * (1 + Math.abs(roll) * 1.9);
  const flat = { x: 0.5, y: 0.5, roll, zoom, bars: 0, level: 1 };
  if (b >= 59 && b < 61.5)
    return {
      ...flat,
      x: go(b, 59, 61.5, 0.5, 0.44),
      y: go(b, 59, 61.5, 0.5, 0.46),
      zoom: zoom * go(b, 59, 59.6, 1.14, 1, settle) * go(b, 59.5, 61.5, 1, 1.1),
    };
  if (b >= 74) {
    // From the clock's face back to the page it is on.
    const u = go(b, 74, 75.3, 0, 1);
    return {
      ...flat,
      ...{ x: mix(0.727, 0.5, u), y: mix(0.49, 0.5, u), roll: 0 },
      zoom: 2.3 * (1.01 / 2.3) ** u,
      bars: first.camera(b).bars,
    };
  }
  return flat;
}

/* --- What is written over it ----------------------------------------------- */
const STEEL = "#a9adb3";
const DARK = "#0b0c0e";
const RED = "#e5352b";
/** A work's name and what it is: from which beat to which. */
const NAMES = [
  [38, 40, "PROJECT TALOS", "BRAND IDENTITY // 2026", DARK],
  [40.6, 43.3, "SUBJECT 25", "CLASSIFIED DOSSIER // PROJECT TALOS"],
  [47.26, 50.2, "AKIRA", "POSTER // PROJECT TALOS"],
  [50.7, 55.9, "TALOS MK-1", "DESK MAT // PROJECT TALOS"],
  [56.4, 59, "NEXUS", "HTTP SERVER IN C++"],
];
export function signs(b) {
  const all = [];
  const EDGE = 84;
  for (const [on, off, name, kind, ink] of NAMES) {
    if (b < on || b >= off) continue;
    const fade = go(b, off - 0.25, off, 1, 0, even);
    all.push(
      {
        ...{ text: name, face: "Jura", weight: 300, size: 56, gap: 0.16 },
        ...{ ink: ink ?? "#f2f0ec", x: EDGE - 3, y: 992, fade },
        open: settle(clamp((b - on) / 0.45)),
      },
      {
        ...{ text: kind, size: 25, gap: 0.14, ink: ink ?? STEEL },
        ...{ x: EDGE + 30, y: 1040, fade },
        open: settle(clamp((b - on - 0.12) / 0.45)),
      },
      {
        ...{ box: [14, 14], ink: RED, x: EDGE, y: 1024 },
        fade: fade * (0.4 + 0.6 * kick(b, 5)),
      },
    );
  }
  // The silence says what the owner's banner says.
  const line = (on, text, y) => {
    if (b < on || b >= 79.95) return;
    all.push({
      ...{ text, face: "Jura", weight: 300, size: 44, gap: 0.18 },
      ...{ x: EDGE, y, fade: go(b, on, on + 0.35, 0, 1) },
    });
  };
  if (b > 77 && b < 80) {
    line(77.05, "THE LOUDEST SYSTEM OVERRIDE", 526);
    line(77.76, "IS THE ONE THEY NEVER HEAR", 596);
  }
  return all;
}
