/*
  Vectors, rotations and matrices for the space. Matrices are column-major,
  the order WebGL reads. A rotation is a quaternion: four numbers that hold
  "turn this much about that axis" and, unlike three angles, blend smoothly
  from one to another (slerp), which is what a flying camera needs.
*/

export type V3 = readonly [number, number, number];
export type Quat = readonly [number, number, number, number];
export type Mat4 = Float32Array;

export const clamp = (value: number, low = 0, high = 1) =>
  Math.min(high, Math.max(low, value));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 0 before `a`, 1 after `b`, and an S-shaped ramp between them. */
export function smooth(a: number, b: number, value: number) {
  const t = clamp((value - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export const add = (a: V3, b: V3): V3 => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
];
export const sub = (a: V3, b: V3): V3 => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
];
export const scale = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const length = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const mix = (a: V3, b: V3, t: number): V3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

export const IDENTITY: Quat = [0, 0, 0, 1];

/** a then b, as one rotation (b is applied first, as with matrices). */
export function compose(a: Quat, b: Quat): Quat {
  const [ax, ay, az, aw] = a;
  const [bx, by, bz, bw] = b;
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ];
}

/** Turn left or right (yaw), look up or down (pitch), tilt (roll). */
export function turn(yaw: number, pitch = 0, roll = 0): Quat {
  const y: Quat = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
  const x: Quat = [Math.sin(pitch / 2), 0, 0, Math.cos(pitch / 2)];
  const z: Quat = [0, 0, Math.sin(roll / 2), Math.cos(roll / 2)];
  return compose(compose(y, x), z);
}

export function rotate(q: Quat, v: V3): V3 {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [
    v[0] + w * tx + y * tz - z * ty,
    v[1] + w * ty + z * tx - x * tz,
    v[2] + w * tz + x * ty - y * tx,
  ];
}

/** The rotation that points the camera (which looks down -z) along `dir`. */
export function facing(dir: V3): Quat {
  const yaw = Math.atan2(-dir[0], -dir[2]);
  const pitch = Math.atan2(dir[1], Math.hypot(dir[0], dir[2]));
  return turn(yaw, pitch);
}

/** The shortest smooth blend between two rotations. */
export function slerp(a: Quat, b: Quat, t: number): Quat {
  let cos = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const sign = cos < 0 ? -1 : 1;
  cos *= sign;
  let ka = 1 - t;
  let kb = t;
  if (cos < 0.9995) {
    const angle = Math.acos(cos);
    const sin = Math.sin(angle);
    ka = Math.sin(ka * angle) / sin;
    kb = Math.sin(kb * angle) / sin;
  }
  kb *= sign;
  const q = [0, 1, 2, 3].map((i) => a[i] * ka + b[i] * kb);
  const n = Math.hypot(q[0], q[1], q[2], q[3]);
  return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
}

export function perspective(
  fovY: number,
  aspect: number,
  near: number,
  far: number,
): Mat4 {
  const f = 1 / Math.tan(fovY / 2);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[10] = (far + near) / (near - far);
  m[11] = -1;
  m[14] = (2 * far * near) / (near - far);
  return m;
}

/** Places something: rotation `q`, then position `p`. */
export function place(p: V3, q: Quat): Mat4 {
  const x = rotate(q, [1, 0, 0]);
  const y = rotate(q, [0, 1, 0]);
  const z = rotate(q, [0, 0, 1]);
  return new Float32Array([...x, 0, ...y, 0, ...z, 0, ...p, 1]);
}

/** The camera's matrix: the opposite of placing it at `p`, turned by `q`. */
export function lookFrom(p: V3, q: Quat): Mat4 {
  const x = rotate(q, [1, 0, 0]);
  const y = rotate(q, [0, 1, 0]);
  const z = rotate(q, [0, 0, 1]);
  return new Float32Array([
    x[0],
    y[0],
    z[0],
    0,
    x[1],
    y[1],
    z[1],
    0,
    x[2],
    y[2],
    z[2],
    0,
    -dot(x, p),
    -dot(y, p),
    -dot(z, p),
    1,
  ]);
}

export function multiply(a: Mat4, b: Mat4): Mat4 {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      out[c * 4 + r] =
        a[r] * b[c * 4] +
        a[r + 4] * b[c * 4 + 1] +
        a[r + 8] * b[c * 4 + 2] +
        a[r + 12] * b[c * 4 + 3];
  return out;
}

/** A lamp being switched on: two short dips, then steady. */
export const strike = (t: number) =>
  t <= 0
    ? 0
    : t >= 1
      ? 1
      : t < 0.18
        ? 0.8
        : t < 0.32
          ? 0.15
          : t < 0.55
            ? 0.7
            : t < 0.66
              ? 0.4
              : 1;

/** Repeatable random numbers in [0, 1): the same seed, the same world. */
export function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A cubic-bezier easing curve, solved the way CSS does it. */
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const curve = (a: number, b: number, t: number) =>
    ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let low = 0;
    let high = 1;
    for (let i = 0; i < 24; i++) {
      const middle = (low + high) / 2;
      if (curve(x1, x2, middle) < x) low = middle;
      else high = middle;
    }
    return curve(y1, y2, (low + high) / 2);
  };
}

/**
 * A critically damped spring: moves a value to its target as fast as it can
 * without overshooting, whatever the frame rate. `time` is roughly how long
 * it takes. Returns the new value and its speed.
 */
export function spring(
  value: number,
  speed: number,
  target: number,
  time: number,
  dt: number,
): [number, number] {
  const omega = 2 / Math.max(0.0001, time);
  const x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = value - target;
  const step = (speed + omega * change) * dt;
  return [target + (change + step) * decay, (speed - omega * step) * decay];
}
