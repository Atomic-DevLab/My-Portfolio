import { clamp, random, turn, type Quat, type V3 } from "./math";
import { PACKED, SHARD_SHEET, shardBox } from "./shards";

/*
  The space behind every page: what hangs where. Plain data and pure
  functions, so it can be read, changed and tested without a screen.

  - A station is a place in the space that belongs to a page. The camera
    rests FOCAL units in front of it and flies there when the page opens.
  - A station's pieces hang around a slot: the empty area its page keeps
    free for them ([data-space-slot]). Inside it, positions are in slot
    units: the slot is 2 units high (y from -1 to 1), x grows to the right
    and z comes towards you. So one set fits every screen.
  - Its edge pieces hang at the sides of the screen instead, close to the
    camera, out of focus: the foreground.
  - The field is the drift of screens between the stations.
*/

/** The camera's distance to the plane that is in focus at rest. */
export const FOCAL = 10;
/** The camera's angle of view, top to bottom, in radians. */
export const FOV = (34 * Math.PI) / 180;
/** Half the height of what the camera sees at the focal plane. */
export const HALF = FOCAL * Math.tan(FOV / 2);

/** The screens drawn in code (screens.ts). */
export const SHEETS = [
  "frames",
  "intel",
  "log",
  "files",
  "http",
  "source",
  "links",
  "pool",
  "map",
  "channels",
  "dial",
  "serial",
  "plates",
  "mark",
  "shards",
  "clock",
] as const;
export type SheetId = (typeof SHEETS)[number];

/** Each screen's size in pixels, which also sets its shape in the space. */
export const SHEET_SIZE: Record<SheetId, readonly [number, number]> = {
  frames: [1024, 1024],
  intel: [1024, 640],
  log: [1024, 768],
  files: [1152, 768],
  http: [1024, 704],
  source: [1024, 640],
  links: [1152, 896],
  pool: [1152, 768],
  map: [1152, 896],
  channels: [1024, 448],
  dial: [1024, 1024],
  serial: [256, 1024],
  plates: [1024, 640],
  mark: [1024, 832],
  shards: [SHARD_SHEET, SHARD_SHEET],
  clock: [1024, 1024],
};

/** The owner's artwork (assets/). */
export const PICTURES = ["views", "dossier", "akira"] as const;
export type PictureId = (typeof PICTURES)[number];
export type TextureId = SheetId | PictureId;

/** x, y, width and height, as fractions of the texture, from its top left. */
export type Part = readonly [number, number, number, number];

export type Piece = {
  show: TextureId;
  part?: Part;
  at: V3;
  /** Width, in slot units (edge pieces: world units). */
  w: number;
  yaw?: number;
  pitch?: number;
  roll?: number;
  /** How much the screen curves around you, in radians across its width. */
  bend?: number;
  /** Turns about its own centre, in radians a second. */
  spin?: number;
  level?: number;
  /** Seconds after the station starts to form that this piece is born. */
  born: number;
  /** Which edge of the screen x is measured from (edge pieces only). */
  edge?: -1 | 0 | 1;
  /** Left out on narrow screens, where the page's words begin below. */
  wide?: boolean;
  /**
   * Hangs this many times as far away along the resting camera's line of
   * sight, and as many times as big: the same from there, and only there.
   */
  ray?: number;
};

/** A line between pieces: 45-degree bends, a node at each end. */
export type Link = {
  points: readonly V3[];
  born: number;
  level?: number;
  /** A red signal runs along it. */
  signal?: boolean;
};

export type StationId =
  | "home"
  | "work"
  | "about"
  | "contact"
  | "project-talos"
  | "nexus"
  | "the-dossier"
  | "lost";

export type Station = {
  id: StationId;
  /** The slot plane's centre, and the way the station faces. */
  at: V3;
  yaw: number;
  /** How bright the space stays behind the page's text (0 to 1). */
  behind: number;
  /** The screens that light up when the visitor points at a link here. */
  signs: readonly TextureId[];
  /** The slot's shape (width / height) that the set was arranged for. */
  shape: number;
  pieces: readonly Piece[];
  edges: readonly Piece[];
  links: readonly Link[];
  /** The 3D head (figure.ts): its middle, its height, and when it is born. */
  figure?: { at: V3; size: number; born: number };
};

const deg = Math.PI / 180;

/** One of the four side portraits: its frame, and the picture in it. */
function view(index: 0 | 1 | 2 | 3, at: V3, w: number, born: number, yaw = 0) {
  const column = index % 2;
  const row = Math.floor(index / 2);
  const part: Part = [column / 2, row / 2, 0.5, 0.5];
  return [
    {
      show: "views",
      part,
      at: [at[0], at[1] + w * 0.082, at[2] - 0.012],
      w: w * 0.74,
      yaw,
      born: born + 0.25,
    },
    { show: "frames", part, at, w, yaw, born },
  ] satisfies Piece[];
}

/**
 * Hangs the pieces of a set, written down the way they are seen: x, y and
 * width are where a piece lands on the screen, and z only says how near or
 * far it hangs. Things in the distance are made bigger to match, so moving
 * a piece in depth changes its focus and its parallax, not the composition.
 * `unit` is half the page's slot, in world units, on a usual screen.
 */
const hanging =
  (unit: number) =>
  (
    show: TextureId,
    [x, y, z]: V3,
    w: number,
    born: number,
    rest: Partial<Piece> = {},
  ): Piece => {
    const k = 1 - (z * unit) / FOCAL;
    return { show, at: [x * k, y * k, z], w: w * k, born, ...rest };
  };
/** An inner page's slot; the home page's is half the screen high. */
const hung = hanging(1.55);
const hungAtHome = hanging(2.35);

const home: Station = {
  id: "home",
  at: [0, 0, 0],
  yaw: 0,
  behind: 0.2,
  signs: ["intel", "log"],
  shape: 1.5,
  figure: { at: [0, 0, 0], size: 2, born: 0.1 },
  // The name is the page's word, and the head its picture: the rest of the
  // set is only a halo and one screen in the distance.
  pieces: [
    hungAtHome("dial", [0.02, 0.1, -1.3], 2.2, 0.1, {
      spin: 0.028,
      level: 0.5,
    }),
    hungAtHome("map", [-1.15, 0.5, -2.7], 1.35, 0.5, {
      yaw: 20 * deg,
      level: 0.6,
    }),
  ],
  edges: [],
  links: [],
};

const work: Station = {
  id: "work",
  at: [21, -3, -17],
  yaw: -34 * deg,
  behind: 0.14,
  signs: ["files", "dossier", "http", "source"],
  shape: 1.5,
  pieces: [
    hung("files", [-1.0, 0.16, -3.3], 1.4, 0.35, {
      yaw: 20 * deg,
      level: 0.55,
    }),
    hung("akira", [1.12, 0.52, -2.4], 1.45, 0.25, {
      yaw: -24 * deg,
      level: 0.85,
    }),
    hung("dossier", [0.04, 0.1, 0], 1.82, 0.1, { yaw: -7 * deg }),
    hung("http", [-0.62, -0.66, 0.6], 0.92, 0.6, { yaw: 15 * deg }),
    hung("source", [0.98, -0.64, 0.8], 0.84, 0.75, { yaw: -17 * deg }),
  ],
  edges: [],
  links: [
    {
      points: [
        [-0.72, -0.28, 0],
        [-0.86, -0.36, 0.3],
        [-0.86, -0.42, 0.6],
      ],
      born: 0.6,
      signal: true,
    },
    {
      points: [
        [0.78, -0.34, 0],
        [0.92, -0.42, 0.5],
        [0.92, -0.46, 0.8],
      ],
      born: 0.8,
    },
  ],
};

const about: Station = {
  id: "about",
  at: [-22, 4, -15],
  yaw: 36 * deg,
  behind: 0.14,
  signs: ["links", "intel", "log"],
  shape: 1.5,
  pieces: [
    hung("source", [-1.05, 0.62, -3], 1.3, 0.5, {
      yaw: 20 * deg,
      level: 0.7,
    }),
    hung("map", [1.2, 0.5, -3.2], 1.5, 0.4, {
      yaw: -22 * deg,
      level: 0.7,
    }),
    hung("dial", [0.02, 0.02, -1.5], 2.05, 0.1, {
      spin: -0.03,
      level: 0.45,
    }),
    hung("links", [-0.2, 0.08, 0], 1.62, 0.15, { yaw: -6 * deg }),
    hung("channels", [-0.66, -0.7, 0.7], 0.8, 0.8, { yaw: 14 * deg }),
    hung("log", [1.05, -0.6, 0.6], 0.82, 0.65, { yaw: -14 * deg }),
  ],
  edges: [],
  links: [
    {
      points: [
        [0.5, -0.46, 0],
        [0.58, -0.54, 0.3],
        [0.66, -0.54, 0.6],
      ],
      born: 0.6,
      signal: true,
    },
    {
      points: [
        [-0.7, -0.4, 0],
        [-0.84, -0.5, 0.4],
        [-0.9, -0.5, 0.7],
      ],
      born: 0.8,
    },
  ],
};

const contact: Station = {
  id: "contact",
  at: [3, 12, -34],
  yaw: 6 * deg,
  behind: 0.14,
  signs: ["map", "clock", "channels"],
  shape: 1.5,
  pieces: [
    hung("map", [-1.1, 0.56, -3.1], 1.4, 0.5, {
      yaw: 20 * deg,
      level: 0.7,
    }),
    hung("log", [1.3, 0.62, -3], 1.2, 0.55, {
      yaw: -22 * deg,
      level: 0.65,
    }),
    hung("dial", [0, 0.02, -1.1], 2.2, 0.3, { spin: 0.05, level: 0.5 }),
    hung("clock", [0, 0.02, 0], 1.7, 0.1, { yaw: -5 * deg }),
    hung("channels", [0.98, -0.66, 0.7], 0.9, 0.65, { yaw: -12 * deg }),
    hung("serial", [-1.02, 0.3, 0.5], 0.24, 0.8, {
      yaw: 16 * deg,
      level: 0.8,
    }),
  ],
  edges: [
    {
      show: "plates",
      edge: 1,
      at: [0.3, 1.9, 5.3],
      w: 2.4,
      yaw: -26 * deg,
      level: 0.4,
      born: 0.8,
    },
  ],
  links: [
    {
      points: [
        [0.6, -0.36, 0],
        [0.7, -0.46, 0.4],
        [0.7, -0.52, 0.7],
      ],
      born: 0.6,
      signal: true,
    },
  ],
};

/** The Talos mark, `w` slot units wide, as shards that line up at rest. */
function mark(x: number, y: number, w: number, born: number): Piece[] {
  return PACKED.map((shard, i) => {
    const box = shardBox(shard);
    return {
      show: "shards",
      part: [
        shard.x / SHARD_SHEET,
        shard.y / SHARD_SHEET,
        shard.w / SHARD_SHEET,
        shard.h / SHARD_SHEET,
      ],
      at: [x + (box.x * w) / 2, y + (box.y * w) / 2, 0],
      w: (box.w * w) / 2,
      ray: shard.ray,
      born: born + (i % 9) * 0.07,
    };
  });
}

const talosFile: Station = {
  id: "project-talos",
  at: [40, 2, -31],
  yaw: -58 * deg,
  behind: 0.14,
  signs: ["dossier", "akira", "mark"],
  shape: 1.5,
  pieces: [
    hung("dossier", [1.2, 0.5, -3.4], 1.5, 0.45, {
      yaw: -22 * deg,
      level: 0.7,
    }),
    hung("intel", [-1.16, 0.44, -3.2], 1.2, 0.4, {
      yaw: 20 * deg,
      level: 0.6,
    }),
    hung("dial", [0, 0, -1.4], 2.1, 0.2, { spin: -0.035, level: 0.5 }),
    ...mark(0, 0.02, 1.72, 0.1),
    ...view(2, [1.06, -0.58, 0.7], 0.5, 0.7, -14 * deg),
    ...view(0, [-1.02, -0.58, 0.6], 0.48, 0.85, 14 * deg),
  ],
  edges: [
    {
      show: "plates",
      edge: 1,
      at: [0.3, 1.8, 5.2],
      w: 2.4,
      yaw: -28 * deg,
      level: 0.4,
      born: 0.8,
    },
  ],
  links: [
    {
      points: [
        [0.42, -0.34, 0],
        [0.62, -0.52, 0.4],
        [0.9, -0.52, 0.7],
      ],
      born: 0.7,
      signal: true,
    },
    {
      points: [
        [-0.42, -0.34, 0],
        [-0.6, -0.52, 0.4],
        [-0.84, -0.52, 0.6],
      ],
      born: 0.85,
    },
  ],
};

const nexusFile: Station = {
  id: "nexus",
  at: [36, -9, -40],
  yaw: -40 * deg,
  behind: 0.14,
  signs: ["pool", "http"],
  shape: 1.5,
  pieces: [
    hung("links", [-1.1, 0.5, -3.2], 1.4, 0.5, {
      yaw: 20 * deg,
      level: 0.7,
    }),
    hung("files", [1.26, 0.56, -3.2], 1.3, 0.45, {
      yaw: -22 * deg,
      level: 0.7,
    }),
    hung("dial", [0.1, 0.05, -1.6], 2.0, 0.2, { spin: 0.03, level: 0.4 }),
    hung("pool", [0.06, 0.1, 0], 1.95, 0.1, { yaw: -7 * deg }),
    hung("http", [-0.7, -0.74, 0.7], 0.8, 0.6, { yaw: 14 * deg }),
    hung("serial", [1.26, -0.44, 0.6], 0.22, 0.8, {
      yaw: -18 * deg,
      level: 0.8,
    }),
  ],
  edges: [],
  links: [
    {
      points: [
        [-0.7, -0.34, 0],
        [-0.84, -0.42, 0.4],
        [-0.84, -0.46, 0.7],
      ],
      born: 0.7,
      signal: true,
    },
    {
      points: [
        [0.94, -0.3, 0],
        [1.12, -0.42, 0.4],
        [1.2, -0.42, 0.6],
      ],
      born: 0.85,
    },
  ],
};

const dossierFile: Station = {
  id: "the-dossier",
  at: [26, 9, -46],
  yaw: -18 * deg,
  behind: 0.14,
  signs: ["source", "map", "files"],
  shape: 1.5,
  pieces: [
    hung("files", [-1.1, 0.52, -3.2], 1.4, 0.5, {
      yaw: 20 * deg,
      level: 0.7,
    }),
    hung("dossier", [1.26, 0.54, -3], 1.4, 0.45, {
      yaw: -22 * deg,
      level: 0.75,
    }),
    hung("map", [0.04, 0.06, 0], 1.84, 0.1, { yaw: -7 * deg }),
    hung("source", [-0.7, -0.74, 0.7], 0.8, 0.6, { yaw: 14 * deg }),
    hung("log", [1.14, -0.62, 0.6], 0.74, 0.75, { yaw: -14 * deg }),
  ],
  edges: [
    {
      show: "plates",
      edge: 1,
      at: [0.3, 1.8, 5.2],
      w: 2.4,
      yaw: -28 * deg,
      level: 0.4,
      born: 0.8,
    },
  ],
  links: [
    {
      points: [
        [-0.68, -0.4, 0],
        [-0.82, -0.48, 0.4],
        [-0.82, -0.52, 0.7],
      ],
      born: 0.7,
      signal: true,
    },
  ],
};

const lost: Station = {
  id: "lost",
  at: [-6, -16, -26],
  yaw: 12 * deg,
  behind: 0.14,
  signs: [],
  shape: 1.5,
  pieces: [
    hung("dial", [0, 0, -1.2], 2.2, 0.1, { spin: 0.04, level: 0.6 }),
    hung("map", [0.04, 0.02, 0], 1.7, 0.2, { yaw: -7 * deg }),
  ],
  edges: [],
  links: [],
};

export const stations: Record<StationId, Station> = {
  home,
  work,
  about,
  contact,
  "project-talos": talosFile,
  nexus: nexusFile,
  "the-dossier": dossierFile,
  lost,
};

/** The station a page belongs to. */
export function stationFor(path: string): Station {
  const [first = "home", second] = path.split("/").filter(Boolean);
  const name = first === "work" && second ? second : first;
  return Object.hasOwn(stations, name)
    ? stations[name as StationId]
    : stations.lost;
}

/** Where the camera rests for a station: FOCAL in front of it. */
export function restPose(station: Station): { p: V3; q: Quat } {
  const q = turn(station.yaw);
  return {
    p: [
      station.at[0] + Math.sin(station.yaw) * FOCAL,
      station.at[1],
      station.at[2] + Math.cos(station.yaw) * FOCAL,
    ],
    q,
  };
}

/** A rectangle on the page, in CSS pixels from its top left corner. */
export type Slot = { x: number; y: number; w: number; h: number };

/** The widest line of the name, in multiples of its size (type-fit.ts). */
const NAME = 7.98;

/**
 * Where a page's slot will be, until the page itself is there to measure:
 * the same sums as in poster.css, so a set that forms during a flight does
 * not move when its page lands.
 */
export function expectedSlot(
  id: StationId,
  width: number,
  height: number,
): Slot {
  const rem = 16;
  const header = 3.5 * rem;
  if (width < 64 * rem)
    return id === "home"
      ? {
          x: 0,
          y: header + 8,
          w: width,
          h: Math.min(height * 0.52, width * 1.04) - 8,
        }
      : {
          x: 0,
          y: header + 40,
          w: width,
          h: clamp(height * 0.32, 12.5 * rem, 22 * rem) - 16,
        };
  // The page's margin, and the room between its margins.
  const gutter = clamp(4 + width * 0.035, 16, 48);
  const margin = Math.max(gutter, width / 2 - 45 * rem + gutter);
  const room = width - margin * 2;
  if (id !== "home") {
    const x = margin + room * 0.44;
    return {
      x,
      y: header + clamp(20 + width * 0.015, 28, 44) - 8,
      w: width * 0.98 - x,
      h: Math.min(34 * rem, height * 0.7) - 48,
    };
  }
  const beside = width >= 80 * rem;
  const name = Math.min(
    140,
    (room - (beside ? 13.5 * rem : 0)) / NAME,
    beside || height >= 48 * rem ? 140 : height * 0.15,
  );
  const top = header + rem;
  const h = clamp(height - header, 34 * rem, 60 * rem) - rem - name * 0.62;
  if (beside) {
    const x = margin + 24 * rem;
    return { x, y: top, w: margin + NAME * name + 4 * rem - x, h };
  }
  // Between the words and the data, and never wider than that gap.
  const gap = room - 37.5 * rem;
  const fits = Math.min(h, gap / 0.76);
  return { x: margin + 23 * rem, y: top + h - fits, w: gap, h: fits };
}

/**
 * The gallery: behind every station, rows of screens glide past each other
 * on the inside of a curved wall. The wall's axis stands `back` units
 * behind the slot plane. It has no lower end: the two rows below repeat
 * down it, `step` apart, so however far a page scrolls, the wall is there.
 */
export const GALLERY = {
  radius: 15,
  back: 1,
  /** How far round the wall goes, each way from its middle, in radians. */
  sweep: 1.02,
  /** The first row's height, and the distance to the next one down. */
  top: 3.1,
  step: 6.1,
  rows: [
    {
      /** Radians a second. */
      speed: 0.028,
      screens: [
        { show: "files", w: 4.6, level: 0.62 },
        { show: "akira", w: 5.4, level: 0.28 },
        { show: "http", w: 4.4, level: 0.62 },
        { show: "map", w: 4.4, level: 0.62 },
        { show: "dossier", w: 5, level: 0.62 },
        { show: "source", w: 4.6, level: 0.62 },
      ],
    },
    {
      speed: -0.023,
      screens: [
        { show: "pool", w: 4.8, level: 0.62 },
        { show: "dossier", w: 5.2, level: 0.62 },
        { show: "intel", w: 4.4, level: 0.62 },
        { show: "mark", w: 3.8, level: 0.5 },
        { show: "links", w: 4.6, level: 0.62 },
        { show: "akira", w: 5.2, level: 0.28 },
      ],
    },
  ],
} as const satisfies {
  radius: number;
  back: number;
  sweep: number;
  top: number;
  step: number;
  rows: readonly {
    speed: number;
    screens: readonly { show: TextureId; w: number; level: number }[];
  }[];
};

/** One drifting screen of the field, in a box that travels with the camera. */
export type Drifter = {
  show: TextureId;
  part?: Part;
  at: V3;
  w: number;
  q: Quat;
  /** Units a second. */
  drift: V3;
  bend: number;
  phase: number;
  level: number;
};

/** The field's box: width, height and depth. It wraps around the camera. */
export const FIELD: V3 = [44, 26, 46];

const FIELD_SHEETS: readonly { show: TextureId; part?: Part; w: number }[] = [
  { show: "intel", w: 3.2 },
  { show: "files", w: 4.2 },
  { show: "http", w: 3.4 },
  { show: "serial", w: 0.9 },
  { show: "log", w: 3.4 },
  { show: "links", w: 4 },
  { show: "plates", w: 3.4 },
  { show: "source", w: 3.2 },
  { show: "akira", w: 4.4 },
  { show: "dial", w: 3.4 },
  { show: "serial", w: 0.8 },
  { show: "clock", w: 3.2 },
  { show: "dossier", w: 4.4 },
  { show: "mark", w: 2.8 },
  { show: "pool", w: 3.6 },
  { show: "map", w: 3.6 },
];

/** A screen beside a flight's path. `at` is measured from the path. */
export type Escort = {
  show: TextureId;
  part?: Part;
  /** Where along the path, 0 to 1. */
  along: number;
  /** Sideways and up from the path, in units. */
  off: readonly [number, number];
  w: number;
  /** How far it turns to face the path, in radians. */
  lean: number;
  phase: number;
};

const ESCORT_SHEETS: readonly { show: TextureId; w: number }[] = [
  { show: "files", w: 3.4 },
  { show: "akira", w: 3.8 },
  { show: "pool", w: 3.2 },
  { show: "serial", w: 0.8 },
  { show: "links", w: 3.2 },
  { show: "http", w: 2.8 },
  { show: "dossier", w: 3.8 },
  { show: "intel", w: 2.8 },
  { show: "map", w: 3.2 },
  { show: "plates", w: 2.6 },
  { show: "source", w: 2.8 },
  { show: "log", w: 2.8 },
  { show: "dial", w: 3 },
];

const DARK = { show: "map", w: 3.2 } as const;

/**
 * The screens a flight passes. The field alone would leave some flights
 * empty, so every path gets its own: wound around it in a loose spiral,
 * near enough to rush past the lens and never in its way.
 */
export function escortOf(count: number, seed: number): Escort[] {
  const next = random(seed);
  const between = (a: number, b: number) => a + (b - a) * next();
  const from = Math.floor(next() * ESCORT_SHEETS.length);
  return Array.from({ length: count }, (_, i) => {
    const along = 0.1 + (0.72 * (i + next())) / count;
    const pick = ESCORT_SHEETS[(from + i) % ESCORT_SHEETS.length];
    // The pale poster stays out of the start, where it would open right in
    // front of what the visitor was looking at.
    const sheet = pick.show === "akira" && along < 0.45 ? DARK : pick;
    const angle = i * 2.4 + between(-0.5, 0.5);
    const far = between(0, 1);
    const w = sheet.w * between(0.8, 1.15);
    return {
      show: sheet.show,
      along,
      off: [
        Math.cos(angle) * (w * 0.5 + 1.2 + far * 2.6),
        Math.sin(angle) * (1.5 + far * 1.9),
      ],
      w,
      lean: -Math.cos(angle) * between(0.25, 0.7),
      phase: next(),
    };
  });
}

/**
 * The screens that drift through the whole space. The seed is a pick, not a
 * default: of four hundred arrangements, this one keeps the pale posters
 * away from what any page shows at rest, and they still rush past in flight.
 */
export function fieldOf(count: number, seed = 167): Drifter[] {
  const next = random(seed);
  const between = (a: number, b: number) => a + (b - a) * next();
  return Array.from({ length: count }, (_, i) => {
    const sheet = FIELD_SHEETS[i % FIELD_SHEETS.length];
    // Spread evenly in depth, freely across.
    return {
      ...sheet,
      at: [
        (next() - 0.5) * FIELD[0],
        (next() - 0.5) * FIELD[1],
        ((i + next()) / count - 0.5) * FIELD[2],
      ],
      w: sheet.w * between(0.8, 1.5),
      q: turn(between(-42, 42) * deg, between(-7, 7) * deg, 0),
      drift: [between(0.12, 0.3) * (i % 2 ? 1 : -1), between(-0.02, 0.02), 0],
      bend: between(-0.5, 0.5),
      phase: next(),
      level: between(0.5, 0.95),
    };
  });
}
