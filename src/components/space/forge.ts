import { site } from "@/content/site";
import { TALOS_SHARDS } from "../three/station-point/talos-shards";
import { clamp, random, smooth, turn, type Quat, type V3 } from "./math";

/*
  The chrome objects of the inner pages (D42), built in code when they are
  needed: nothing to download. One for each page, and each one is about
  that page: the shattered mark of Project Talos, a server for Nexus, the
  operator's initials, and a clock that tells the operator's local time.

  Everything is cut from flat shapes: a polygon gets a thickness and its
  edges are rounded off a little, because a rounded edge is where polished
  metal catches the light. An object is made of parts, and every part can
  move by itself: that is how it comes together when its page is born, and
  how it opens when the page scrolls on.
*/

export const FORGED = ["talos", "server", "monogram", "clock"] as const;
export type ForgedId = (typeof FORGED)[number];

/** The most parts one object may have (the shader's arrays, figure.ts). */
export const PARTS = 36;

/** What a surface is made of. The numbers are the shader's. */
export const MATERIAL = {
  CHROME: 0,
  DARK: 1,
  GLASS: 2,
  PAINT: 3,
  // Lamps: they shine by themselves.
  LAMP: 4,
  RED: 5,
  THREAD: 6,
} as const;
const { CHROME, DARK, GLASS, PAINT, LAMP, RED, THREAD } = MATERIAL;

type P2 = readonly [number, number];

type Part = {
  /** The point it turns about, in the object. Its corners start there. */
  at: V3;
  /** Where it comes from when the object forms, measured from its place, and
   *  the way it goes when the object opens. */
  from: V3;
  /** How it is turned there: yaw, pitch and roll. */
  tilt: V3;
  /** Seconds after the object starts to form that it sets off. */
  born: number;
};

export type Forged = {
  data: Float32Array;
  index: Uint16Array;
  parts: readonly Part[];
  /** Half its size, each way from the middle. */
  half: V3;
  /** The way it stands, seen from the front. */
  pose: { yaw: number; pitch: number };
};

/** Numbers for one corner: place, direction, part and material. */
export const FLOATS = 8;

class Smith {
  private readonly data: number[] = [];
  private readonly index: number[] = [];
  readonly parts: Part[] = [];
  /** What the next pieces are made of. A lamp has a number of its own, 0 to
   *  63, so no two of them blink together. */
  material: number = CHROME;
  lamp = 0;
  private part = 0;
  /** Turns a flat shape's own directions into the object's. */
  lay: (v: V3) => V3 = (v) => v;

  /** Starts a part: everything made next belongs to it. */
  begin(at: V3, from: V3, tilt: V3, born: number) {
    this.part = this.parts.length;
    this.parts.push({ at, from, tilt, born });
  }

  private corner(p: V3, n: V3) {
    const [x, y, z] = this.lay(p);
    this.data.push(
      x,
      y,
      z,
      ...this.lay(n),
      this.part,
      this.material + this.lamp / 64,
    );
    return this.data.length / FLOATS - 1;
  }

  private quad(corners: readonly (readonly [V3, V3])[]) {
    const [a, b, c, d] = corners.map(([p, n]) => this.corner(p, n));
    this.index.push(a, b, c, a, c, d);
  }

  /**
   * A flat shape with a thickness, its rounded edges `soft` wide. `points`
   * go round it against the clock; it lies in x and y, its middle at `at`.
   */
  slab(points: readonly P2[], thick: number, soft: number, at: V3 = [0, 0, 0]) {
    const count = points.length;
    const steps = soft > 0.004 ? 4 : 1;
    const edges = points.map((a, i) => {
      const b = points[(i + 1) % count];
      const far = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[1] - a[1]) / far, -(b[0] - a[0]) / far] as const;
    });
    // How far each corner moves when the shape shrinks by one.
    const inward = points.map((_, i) => {
      const m = edges[(i + count - 1) % count];
      const n = edges[i];
      const k = Math.min(2.4, 1 / Math.max(0.2, 1 + m[0] * n[0] + m[1] * n[1]));
      return [-(m[0] + n[0]) * k, -(m[1] + n[1]) * k] as const;
    });
    const shrunk = (by: number) =>
      points.map(([x, y], i): P2 => [
        x + inward[i][0] * by + at[0],
        y + inward[i][1] * by + at[1],
      ]);
    const flat = shrunk(soft);
    const triangles = ears(points);
    for (const side of [1, -1]) {
      const z = at[2] + (side * thick) / 2;
      const first = flat.map(([x, y]) => this.corner([x, y, z], [0, 0, side]));
      for (const [a, b, c] of triangles)
        this.index.push(
          first[a],
          first[side > 0 ? b : c],
          first[side > 0 ? c : b],
        );
    }
    /** One line round the shape: how far in, how high, and which way the
     *  surface looks there, from flat (0) to the side (1). */
    const rounds = [1, -1].map((side) =>
      Array.from({ length: steps + 1 }, (_, i) => {
        const angle = (i / steps) * (Math.PI / 2);
        return {
          ring: shrunk(soft * (1 - Math.sin(angle))),
          z: at[2] + side * (thick / 2 - soft * (1 - Math.cos(angle))),
          up: Math.cos(angle) * side,
          out: Math.sin(angle),
        };
      }),
    );
    const lines = [...rounds[0], ...rounds[1].reverse()];
    for (let l = 0; l + 1 < lines.length; l++) {
      const [a, b] = [lines[l], lines[l + 1]];
      edges.forEach(([ex, ey], i) => {
        const j = (i + 1) % count;
        const na: V3 = [ex * a.out, ey * a.out, a.up];
        const nb: V3 = [ex * b.out, ey * b.out, b.up];
        this.quad([
          [[...a.ring[i], a.z], na],
          [[...b.ring[i], b.z], nb],
          [[...b.ring[j], b.z], nb],
          [[...a.ring[j], a.z], na],
        ]);
      });
    }
  }

  box(size: V3, at: V3, soft = 0.001) {
    const [w, h] = [size[0] / 2, size[1] / 2];
    this.slab(
      [
        [-w, -h],
        [w, -h],
        [w, h],
        [-w, h],
      ],
      size[2],
      soft,
      at,
    );
  }

  /** A ring round the middle: a profile (distance out, height) turned once
   *  about the axis that points at you. */
  ring(profile: readonly P2[], steps: number) {
    const count = profile.length;
    for (let i = 0; i < count; i++) {
      const [a, b] = [profile[i], profile[(i + 1) % count]];
      const far = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [nr, nz] = [(b[1] - a[1]) / far, -(b[0] - a[0]) / far];
      const at = (r: number, z: number, k: number): [V3, V3] => {
        const angle = (k / steps) * Math.PI * 2;
        const [c, s] = [Math.cos(angle), Math.sin(angle)];
        return [
          [c * r, s * r, z],
          [c * nr, s * nr, nz],
        ];
      };
      for (let k = 0; k < steps; k++)
        this.quad([
          at(a[0], a[1], k),
          at(a[0], a[1], k + 1),
          at(b[0], b[1], k + 1),
          at(b[0], b[1], k),
        ]);
    }
  }

  done(half: V3, pose: Forged["pose"]): Forged {
    if (this.data.length / FLOATS > 65535) throw new Error("Too many corners");
    return {
      data: new Float32Array(this.data),
      index: new Uint16Array(this.index),
      parts: this.parts,
      half,
      pose,
    };
  }
}

/** Cuts a polygon into triangles, one ear at a time. */
export function ears(points: readonly P2[]) {
  const left = points.map((_, i) => i);
  const found: [number, number, number][] = [];
  const cross = (a: P2, b: P2, c: P2) =>
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  while (left.length > 3) {
    let cut = -1;
    let best = -Infinity;
    for (let i = 0; i < left.length; i++) {
      const trio = [
        left[(i + left.length - 1) % left.length],
        left[i],
        left[(i + 1) % left.length],
      ] as const;
      const [a, b, c] = trio.map((at) => points[at]);
      const area = cross(a, b, c);
      if (area <= best) continue;
      const clear = left.every((at) => {
        if ((trio as readonly number[]).includes(at)) return true;
        const p = points[at];
        return cross(a, b, p) < 0 || cross(b, c, p) < 0 || cross(c, a, p) < 0;
      });
      if (clear || best === -Infinity) {
        if (clear) best = area;
        cut = i;
      }
    }
    found.push([
      left[(cut + left.length - 1) % left.length],
      left[cut],
      left[(cut + 1) % left.length],
    ]);
    left.splice(cut, 1);
  }
  found.push(left as [number, number, number]);
  return found;
}

/** Round the other way if it goes with the clock. */
const counter = (points: readonly P2[]): readonly P2[] =>
  area(points) < 0 ? points.toReversed() : points;
const area = (points: readonly P2[]) =>
  points.reduce((sum, [x, y], i) => {
    const [u, v] = points[(i + 1) % points.length];
    return sum + (x * v - u * y) / 2;
  }, 0);

/* --- Project Talos: the shattered mark ------------------------------------ */

function talos() {
  const smith = new Smith();
  const next = random(11);
  const between = (reach: number) => (next() - 0.5) * 2 * reach;
  const sizes = TALOS_SHARDS.map((points) => Math.abs(area(points)));
  const large = [...sizes].sort((a, b) => b - a)[9];
  let little = 0;
  TALOS_SHARDS.forEach((points, i) => {
    const small = sizes[i] < large;
    if (small) little += 1;
    const xs = points.map(([x]) => x);
    const ys = points.map(([, y]) => y);
    const middle: P2 = [
      (Math.min(...xs) + Math.max(...xs)) / 2,
      (Math.min(...ys) + Math.max(...ys)) / 2,
    ];
    const far = Math.hypot(...middle) || 1;
    const out = small ? 1.5 : 0.95;
    smith.begin(
      [middle[0], middle[1], small ? between(0.34) : between(0.03)],
      [
        (middle[0] / far) * out + between(0.3),
        (middle[1] / far) * out + between(0.3),
        between(small ? 2 : 1.2),
      ],
      [between(small ? 2.4 : 0.9), between(small ? 2.4 : 0.9), between(0.6)],
      (small ? 0.35 : 0) + next() * 0.6,
    );
    // Two of the splinters are the red of the mark's own signal.
    smith.material = small && (little === 4 || little === 9) ? PAINT : CHROME;
    smith.slab(
      counter(points.map(([x, y]): P2 => [x - middle[0], y - middle[1]])),
      small ? 0.05 + next() * 0.06 : 0.26,
      Math.min(0.026, Math.sqrt(sizes[i]) * 0.1),
    );
  });
  return smith.done([1.06, 0.95, 0.42], { yaw: -0.46, pitch: 0.12 });
}

/* --- Nexus: a server, and the threads that run through it ------------------ */

/** Its eight threads, on every one of its four slabs. */
const THREADS = 8;

function server() {
  const smith = new Smith();
  const [X, Z, cut] = [0.92, 0.73, 0.21];
  const levels = 4;
  const gap = 0.35;
  const thick = 0.135;
  const plate = (size: number): readonly P2[] => {
    const [x, z, c] = [X * size, Z * size, cut * size];
    return [
      [-x + c, -z],
      [x, -z],
      [x, z - c],
      [x - c, z],
      [-x, z],
      [-x, -z + c],
    ];
  };
  // A slab lies flat: what is y in its shape points away from you.
  const flat = ([x, y, z]: V3): V3 => [x, z, -y];
  const upright = (v: V3) => v;
  for (let k = 0; k < levels; k++) {
    const y = (k - (levels - 1) / 2) * gap;
    smith.begin(
      [0, y, 0],
      [0, (k + 1) * 0.55 - 0.7, 0],
      [0.5 * (k % 2 ? 1 : -1), 0, 0],
      0.1 + k * 0.22,
    );
    smith.lay = flat;
    smith.material = CHROME;
    smith.slab(plate(1), thick, 0.018);
    // Its lid, let into the top: the metal round it reads as a frame.
    smith.material = DARK;
    smith.slab(plate(0.87), 0.016, 0.006, [0, 0, thick / 2 + 0.006]);
    if (k === levels - 1) {
      smith.material = CHROME;
      for (let i = 0; i < 15; i++)
        smith.box(
          [0.015, 0.84, 0.045],
          [-0.43 + i * 0.061, 0, thick / 2 + 0.03],
          0.003,
        );
    }
    // The front: black glass, one lamp for each thread, and air holes.
    smith.lay = upright;
    const front = Z + 0.004;
    smith.material = GLASS;
    smith.box([1.16, 0.068, 0.014], [-0.12, 0, front]);
    for (let i = 0; i < THREADS; i++) {
      smith.material = i === 4 ? RED : LAMP;
      smith.lamp = (i * 7 + k * 13) % 64;
      smith.box([0.062, 0.02, 0.01], [-0.63 + i * 0.105, 0, front + 0.009]);
    }
    smith.material = DARK;
    smith.lamp = 0;
    for (let i = 0; i < 5; i++)
      smith.box([0.018, 0.032, 0.01], [0.27 + i * 0.04, 0, front + 0.008]);
    // The threads, down to the next slab.
    if (k > 0)
      for (let i = 0; i < THREADS; i++) {
        smith.material = THREAD;
        smith.lamp = i;
        smith.box(
          [i === 4 ? 0.013 : 0.007, gap, 0.004],
          [-0.63 + i * 0.105, -gap / 2, front + 0.024],
        );
      }
    smith.lamp = 0;
  }
  return smith.done([1, 0.72, 0.84], { yaw: -0.62, pitch: 0.4 });
}

/* --- About: the operator's initials --------------------------------------- */

function monogram() {
  const smith = new Smith();
  const c = 0.13; // the 45-degree cut
  const s = 0.2; // how wide a stroke is
  const [w, h] = [0.98, 0.98];
  // Both letters are one stroke that never closes: a stencil's.
  const m: readonly P2[] = [
    [0, 0],
    [s, 0],
    [s, h - s],
    [w / 2 - s / 2, h - s],
    [w / 2 - s / 2, 0.3],
    [w / 2 + s / 2, 0.3],
    [w / 2 + s / 2, h - s],
    [w - s, h - s],
    [w - s, 0],
    [w, 0],
    [w, h],
    [c, h],
    [0, h - c],
  ];
  const a: readonly P2[] = [
    [0, 0],
    [s, 0],
    [s, h - s],
    [w - s, h - s],
    [w - s, 0.46],
    [0.3, 0.46],
    [0.3, 0.46 - s],
    [w - s, 0.46 - s],
    [w - s, 0],
    [w, 0],
    [w, h - c],
    [w - c, h],
    [0, h],
  ];
  const deep = 0.34;
  const apart = 0.055;
  [m, a].forEach((letter, i) => {
    const side = i ? 1 : -1;
    smith.begin(
      [side * (w / 2 + apart), 0, 0],
      [side * 1.1, side * 0.2, -0.6],
      [side * 1.3, 0, 0],
      0.1 + i * 0.18,
    );
    smith.material = CHROME;
    smith.slab(
      letter.map(([x, y]): P2 => [x - w / 2, y - h / 2]),
      deep,
      0.02,
    );
  });
  // The signal: a lit line in the A's open middle.
  smith.begin([0, 0, 0], [0.8, 0, 0.6], [0, 0, 0], 0.7);
  smith.material = RED;
  smith.box([w - s * 2 - 0.16, 0.014, 0.05], [apart + w / 2, -0.4, 0.12]);
  return smith.done([1.06, 0.52, 0.2], { yaw: -0.5, pitch: 0.16 });
}

/* --- Contact: a clock ------------------------------------------------------ */

/** The parts that are its hands: hour, minute and second. */
const HANDS = 1;

function clock() {
  const smith = new Smith();
  const long = (half: number, from: number, to: number): readonly P2[] => [
    [-half * 0.6, from],
    [half * 0.6, from],
    [half, from + (to - from) * 0.3],
    [half * 0.45, to],
    [-half * 0.45, to],
    [-half, from + (to - from) * 0.3],
  ];
  smith.begin([0, 0, 0], [0, 0, -1.2], [0.9, 0.3, 0], 0.05);
  smith.ring(
    [
      [0.9, -0.1],
      [0.92, -0.12],
      [1.0, -0.12],
      [1.03, -0.08],
      [1.03, 0.04],
      [1.0, 0.1],
      [0.96, 0.12],
      [0.92, 0.1],
      [0.9, 0.05],
    ],
    96,
  );
  // The face: dark glass, and a bar for every hour.
  smith.material = GLASS;
  smith.slab(
    Array.from({ length: 48 }, (_, i): P2 => {
      const angle = (i / 48) * Math.PI * 2;
      return [Math.cos(angle) * 0.905, Math.sin(angle) * 0.905];
    }),
    0.03,
    0.001,
    [0, 0, -0.08],
  );
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    smith.lay = ([x, y, z]) => [x * cos + y * sin, -x * sin + y * cos, z];
    const hour = i % 5 === 0;
    const quarter = i % 15 === 0;
    smith.material = hour ? CHROME : DARK;
    const length = quarter ? 0.2 : hour ? 0.12 : 0.045;
    smith.box(
      [quarter ? 0.05 : hour ? 0.034 : 0.008, length, hour ? 0.07 : 0.02],
      [0, 0.86 - length / 2, -0.04],
      hour ? 0.008 : 0.001,
    );
  }
  smith.lay = (v) => v;
  for (const [half, to, z, thick] of [
    [0.048, 0.5, 0.04, 0.05],
    [0.036, 0.76, 0.1, 0.045],
  ]) {
    smith.begin([0, 0, z], [0, 0, 1.1], [0, 0.5, 2.2], 0.45);
    smith.material = CHROME;
    smith.slab(long(half, -0.13, to), thick, 0.01);
  }
  smith.begin([0, 0, 0.145], [0, 0, 1.4], [0, 0.4, -2.6], 0.6);
  smith.material = RED;
  smith.box([0.011, 1.0, 0.014], [0, 0.32, 0]);
  smith.begin([0, 0, 0.12], [0, 0, 1.6], [0, 0, 0], 0.7);
  smith.material = CHROME;
  smith.slab(
    Array.from({ length: 24 }, (_, i): P2 => {
      const angle = (i / 24) * Math.PI * 2;
      return [Math.cos(angle) * 0.065, Math.sin(angle) * 0.065];
    }),
    0.12,
    0.018,
  );
  return smith.done([1.04, 1.04, 0.24], { yaw: -0.42, pitch: 0.12 });
}

const MAKERS: Record<ForgedId, () => Forged> = {
  talos,
  server,
  monogram,
  clock,
};
export const forge = (id: ForgedId) => MAKERS[id]();

/* --- How its parts move ---------------------------------------------------- */

const hands = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/** How far round each hand is, in turns, in the operator's time zone. */
export function timeOf(now: number) {
  if (Number.isNaN(now)) return [0, 0, 0] as const;
  const [h, m, s] = hands
    .formatToParts(now)
    .filter((part) => part.type !== "literal")
    .map((part) => Number(part.value));
  // It sweeps: a hand that jumps would look like a dropped frame.
  const seconds = s + (now % 1000) / 1000;
  const minutes = m + seconds / 60;
  return [((h % 12) + minutes / 60) / 12, minutes / 60, seconds / 60] as const;
}

/**
 * Where every part is: for each one its place and size, then its turn.
 * `age` is seconds since the object started to form, `open` how far it has
 * come apart again (0 to 1), and `now` the time of day in milliseconds; a
 * clock that does not know it has no hands.
 */
export function movesOf(
  id: ForgedId,
  { parts }: Forged,
  age: number,
  open: number,
  time: number,
  now: number,
) {
  const places = new Float32Array(PARTS * 4);
  const turns = new Float32Array(PARTS * 4);
  const told = id === "clock" ? timeOf(now) : null;
  const handless = told !== null && Number.isNaN(now);
  parts.forEach(({ at, from, tilt, born }, i) => {
    const t = clamp((age - born) / 1.5);
    const away = (1 - t) ** 4;
    // Loose splinters are never quite still.
    const loose = id === "talos" ? smooth(1.6, 3, age) * 0.012 : 0;
    const reach = away + open * 0.42;
    const float = Math.sin(time * 0.6 + i * 1.7) * loose;
    places.set(
      [
        at[0] + from[0] * reach,
        at[1] + from[1] * reach + float,
        at[2] + from[2] * reach + float,
        handless && i > 0 ? 0 : smooth(0, 0.25, t),
      ],
      i * 4,
    );
    const lean = away + open * 0.3;
    let q: Quat = turn(tilt[0] * lean, tilt[1] * lean, tilt[2] * lean);
    const hand = told?.[i - HANDS];
    if (hand !== undefined) {
      const angle = hand * Math.PI * 2;
      q = turn(0, tilt[1] * lean, tilt[2] * away - angle);
    }
    turns.set(q, i * 4);
  });
  return { places, turns };
}
