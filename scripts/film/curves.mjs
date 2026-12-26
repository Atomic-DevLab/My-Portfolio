/*
  The curves a film moves on, and how it feels the song (D43). `b` is always
  the time, in beats.
*/
import { readFileSync } from "node:fs";
import { BEAT } from "./beat.mjs";

/** What listen.mjs heard. */
const heard = JSON.parse(readFileSync(".verify/film/song/beat.json", "utf8"));

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, u) => a + (b - a) * u;
export const even = (u) => u;
/** Starts at full speed and settles: what an impact does. */
export const settle = (u) => 1 - (1 - u) ** 4;
/** Starts slowly and ends at full speed: what leads to one. */
export const gather = (u) => u ** 3;
/** Neither its start nor its end can be seen. */
export const glide = (u) => u * u * u * (u * (u * 6 - 15) + 10);
/** From `a` to `b` between two beats. */
export const go = (b, from, to, a, z, ease = glide) =>
  mix(a, z, ease(clamp((b - from) / (to - from))));

/** 1 at a strike, then dying away. It is up within two pictures. */
export const ring = (hits, b, fade) => {
  let level = 0;
  for (const { beat, power } of hits) {
    const age = b - beat;
    if (age < 0) break;
    if (age * fade > 8) continue;
    level = Math.max(
      level,
      power * clamp(age / 0.05) * Math.exp(-Math.max(0, age - 0.05) * fade),
    );
  }
  return level;
};
export const kick = (b, fade = 5) => ring(heard.kicks, b, fade);
export const snare = (b, fade = 4) => ring(heard.snares, b, fade);
export const bass = (b) => {
  const at = b * BEAT * 60;
  const i = Math.floor(at);
  return mix(heard.bass[i] ?? 0, heard.bass[i + 1] ?? 0, at - i);
};

/** The hand that holds the camera: slow, uneven, never still. */
export const hand = (b, seed) =>
  0.6 * Math.sin(b * 0.61 + seed * 1.7) +
  0.3 * Math.sin(b * 1.37 + seed * 2.9 + 1) +
  0.1 * Math.sin(b * 2.9 + seed * 5.3);

/** A lamp being switched on at a beat, with one short dip. */
export const lamp = (b, on) => {
  const age = b - on;
  if (age <= 0) return 0;
  if (age < 0.08) return 0.7;
  if (age < 0.16) return 0.35;
  return mix(0.75, 1, settle(clamp((age - 0.16) / 0.8)));
};

/** A smooth way through `[beat, value]` points that never overshoots one. */
export function keys(b, points) {
  const last = points.length - 1;
  if (b <= points[0][0]) return points[0][1];
  if (b >= points[last][0]) return points[last][1];
  const i = points.findIndex(([on]) => on > b) - 1;
  const slope = (k) =>
    (points[k + 1][1] - points[k][1]) / (points[k + 1][0] - points[k][0]);
  /** How fast it goes through a point: not at all where it turns round. */
  const speed = (k) => {
    if (k === 0) return slope(0);
    if (k === last) return slope(last - 1);
    const [before, after] = [slope(k - 1), slope(k)];
    if (before * after <= 0) return 0;
    return (2 * before * after) / (before + after);
  };
  const [[t0, v0], [t1, v1]] = [points[i], points[i + 1]];
  const long = t1 - t0;
  const u = (b - t0) / long;
  return (
    v0 * (1 + 2 * u) * (1 - u) ** 2 +
    speed(i) * long * u * (1 - u) ** 2 +
    v1 * u * u * (3 - 2 * u) +
    speed(i + 1) * long * u * u * (u - 1)
  );
}
/** From value to value, each one reached in a rush that settles: `[beat it
 *  leaves on, value]`. `long` is how many beats a way takes. */
export function steps(b, points, long = 0.4, ease = settle) {
  let at = points[0][1];
  for (const [on, value] of points.slice(1))
    at = mix(at, value, ease(clamp((b - on) / long)));
  return at;
}
/** Numbers that look like chance and are the same every time. */
export const chance = (i, seed = 0) => {
  const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
