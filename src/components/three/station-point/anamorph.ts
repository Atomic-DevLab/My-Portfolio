import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  ShapeUtils,
  Vector2,
} from "three";

/*
  The Station Point (D35): an anamorphic sculpture. Every shard of a flat
  mark is moved off the mark's plane onto a plane of its own, at its own
  depth and tilt, but each of its corners stays on the ray from the
  station point (the camera's resting place) through that corner's spot
  on the flat mark. So from the station point the shards line up into
  the mark exactly, and from anywhere else they come apart into planes
  hung in depth. Only the camera ever moves.

  Units: the mark is 2 wide, centred on the origin in the plane z = 0.
  The station point is at (0, 0, STATION_DISTANCE), looking at the origin.
*/

export const STATION_DISTANCE = 6;

type Point = readonly [number, number];
type Shard = readonly Point[];
export type Vec3 = [number, number, number];

/** A small seeded random, so the sculpture is the same on every visit. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type PlacedShard = {
  /** The shard's corners on its own plane, in the mark's order. */
  front: Vec3[];
  /** The same corners pushed back along their rays: its thickness. */
  back: Vec3[];
  /** Where the shard's plane crosses its centroid's ray. */
  anchor: Vec3;
  /** The centroid's spot on the flat mark. */
  home: Vec3;
};

/**
 * Places every shard on its own plane in depth, keeping each corner on
 * its ray from the station point. The frame's shards stay nearer the
 * mark's plane and tilt less; the fragments scatter further.
 */
export function placeShards(
  shards: readonly Shard[],
  { seed = 25, frame = 8, thickness = 0.05 } = {},
): PlacedShard[] {
  const D = STATION_DISTANCE;
  const random = seeded(seed);

  return shards.map((shard, index) => {
    const isFrame = index < frame;
    const cu = shard.reduce((sum, p) => sum + p[0], 0) / shard.length;
    const cv = shard.reduce((sum, p) => sum + p[1], 0) / shard.length;

    const depth = isFrame
      ? lerp(-1.3, 1.1, random())
      : lerp(-2.6, 2.2, random());
    const maxTilt = isFrame ? 0.5 : 0.85;
    const yaw = (random() * 2 - 1) * maxTilt;
    const pitch = (random() * 2 - 1) * maxTilt;
    const n: Vec3 = [
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch),
    ];

    // The plane passes through the centroid's ray at that depth.
    const tq = (D - depth) / D;
    const anchor: Vec3 = [tq * cu, tq * cv, depth];
    const nq = n[0] * anchor[0] + n[1] * anchor[1] + n[2] * (anchor[2] - D);

    // A corner (u, v) of the flat mark, moved along its ray onto the plane.
    const onRay = (u: number, v: number, extra = 0): Vec3 => {
      const t = nq / (n[0] * u + n[1] * v - n[2] * D) + extra;
      return [t * u, t * v, D - t * D];
    };

    return {
      front: shard.map(([u, v]) => onRay(u, v)),
      back: shard.map(([u, v]) => onRay(u, v, thickness / D)),
      anchor,
      home: [cu, cv, 0],
    };
  });
}

/** Where the station point sees a point in space, on the mark's plane. */
export function projectFromStation([x, y, z]: Vec3): Point {
  const scale = STATION_DISTANCE / (STATION_DISTANCE - z);
  return [x * scale, y * scale];
}

export type Anamorph = {
  /** The shards' faces: bone, filled in a sweep (aOrder), one red (aSignal). */
  fronts: BufferGeometry;
  /** The shards' thickness: side walls, toned by their angle to the light. */
  sides: BufferGeometry;
  /** Hairlines: each shard's front and back outline and its corners' depth. */
  edges: BufferGeometry;
  /** Projection lines: each shard back to its place on the flat mark. */
  rays: BufferGeometry;
};

export function buildAnamorph(
  shards: readonly Shard[],
  {
    signal = -1,
    frame = 8,
    bone = new Color("#ecebe7"),
    steel = new Color("#6b6b6f"),
    ray = new Color("#4a4a4d"),
  } = {},
): Anamorph {
  const placed = placeShards(shards, { frame });

  const fronts: number[] = [];
  const order: number[] = [];
  const signals: number[] = [];
  const sides: number[] = [];
  const sideColors: number[] = [];
  const edges: number[] = [];
  const edgeColors: number[] = [];
  const rays: number[] = [];
  const rayColors: number[] = [];

  const light: Vec3 = [-0.45, 0.7, 0.55];
  const lightLength = Math.hypot(...light);

  placed.forEach(({ front, back, anchor, home }, index) => {
    const shard = shards[index];

    // The fill sweeps round the mark from its top-left corner, clockwise.
    const angle = Math.atan2(home[1], home[0]);
    const sweep =
      ((Math.PI * 0.82 - angle + Math.PI * 4) % (Math.PI * 2)) / (Math.PI * 2);

    const contour = shard.map(([u, v]) => new Vector2(u, v));
    for (const [a, b, c] of ShapeUtils.triangulateShape(contour, [])) {
      for (const k of [a, b, c]) {
        fronts.push(...front[k]);
        order.push(sweep);
        signals.push(index === signal ? 1 : 0);
      }
    }

    const count = shard.length;
    for (let k = 0; k < count; k++) {
      const k2 = (k + 1) % count;
      // Tone each wall by how much it faces the light.
      const e1 = front[k2].map((value, i) => value - front[k][i]);
      const e2 = back[k].map((value, i) => value - front[k][i]);
      const normal = [
        e1[1] * e2[2] - e1[2] * e2[1],
        e1[2] * e2[0] - e1[0] * e2[2],
        e1[0] * e2[1] - e1[1] * e2[0],
      ];
      const facing = Math.abs(
        (normal[0] * light[0] + normal[1] * light[1] + normal[2] * light[2]) /
          ((Math.hypot(...normal) || 1) * lightLength),
      );
      const tone = bone.clone().multiplyScalar(0.06 + 0.22 * facing);
      for (const p of [
        front[k],
        front[k2],
        back[k2],
        front[k],
        back[k2],
        back[k],
      ]) {
        sides.push(...p);
        sideColors.push(tone.r, tone.g, tone.b);
      }

      edges.push(...front[k], ...front[k2]);
      edgeColors.push(bone.r, bone.g, bone.b, bone.r, bone.g, bone.b);
      edges.push(...back[k], ...back[k2]);
      edgeColors.push(steel.r, steel.g, steel.b, steel.r, steel.g, steel.b);
      edges.push(...front[k], ...back[k]);
      edgeColors.push(steel.r, steel.g, steel.b, steel.r, steel.g, steel.b);
    }

    // The projection line: from the shard, along its ray, back to its
    // place on the flat mark. From the station point it is a single dot.
    rays.push(...anchor, ...home);
    rayColors.push(ray.r, ray.g, ray.b, ray.r, ray.g, ray.b);
  });

  const geometry = (
    positions: number[],
    attributes: Record<string, [number[], number]> = {},
  ) => {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(positions, 3));
    for (const [name, [values, size]] of Object.entries(attributes)) {
      g.setAttribute(name, new Float32BufferAttribute(values, size));
    }
    g.computeBoundingSphere();
    return g;
  };

  return {
    fronts: geometry(fronts, { aOrder: [order, 1], aSignal: [signals, 1] }),
    sides: geometry(sides, { color: [sideColors, 3] }),
    edges: geometry(edges, { color: [edgeColors, 3] }),
    rays: geometry(rays, { color: [rayColors, 3] }),
  };
}
