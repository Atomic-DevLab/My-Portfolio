import { TALOS_SHARDS } from "../three/station-point/talos-shards";
import { random } from "./math";

/*
  The Talos mark, taken apart (D37). On its own page the mark is 35 loose
  shards that hang at different distances from the camera. Each one is
  scaled and shifted along the camera's own line of sight, so from the one
  place where the camera lands they line up into the mark, and from
  anywhere else they fall apart. That idea is the old Station Point's
  (D35); here the flight to the page is what solves it.

  All the shards share one sheet (the "shards" drawing in screens.ts):
  this file packs them on it, so the drawing and the pieces always agree.
*/

/** The sheet's side, and how many of its pixels one mark unit takes. */
export const SHARD_SHEET = 1024;
export const SHARD_SCALE = 470;
/** Room around each shard, for its soft edges. */
const ROOM = 10;

export type PackedShard = {
  points: readonly (readonly [number, number])[];
  /** Its box on the sheet, in pixels. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Its box in the mark (2 units wide, y up): left and top. */
  left: number;
  top: number;
  /** How far along the line of sight it hangs: 1 is in focus. */
  ray: number;
};

export const PACKED: readonly PackedShard[] = (() => {
  const next = random(25);
  const boxes = TALOS_SHARDS.map((points, index) => {
    const xs = points.map((point) => point[0]);
    const ys = points.map((point) => point[1]);
    const left = Math.min(...xs);
    const top = Math.max(...ys);
    return {
      index,
      points,
      left,
      top,
      w: (Math.max(...xs) - left) * SHARD_SCALE + ROOM * 2,
      h: (top - Math.min(...ys)) * SHARD_SCALE + ROOM * 2,
      // The big shards hold the mark together near the focus; the small
      // ones are thrown further, in front of it and behind it.
      ray: index < 8 ? 0.94 + next() * 0.16 : 0.86 + next() * 0.5,
    };
  }).sort((a, b) => b.h - a.h);

  // Rows, tallest first: the next shard goes beside the last if it fits.
  let x = 0;
  let y = 0;
  let row = 0;
  return boxes
    .map(({ index, points, left, top, w, h, ray }) => {
      if (x + w > SHARD_SHEET) {
        x = 0;
        y += row;
        row = 0;
      }
      const packed = { points, x, y, w, h, left, top, ray };
      x += w;
      row = Math.max(row, h);
      return { index, packed };
    })
    .sort((a, b) => a.index - b.index)
    .map(({ packed }) => packed);
})();

/** Where a point of the mark goes on the sheet. */
export const onSheet = (
  shard: PackedShard,
  [px, py]: readonly [number, number],
) =>
  [
    shard.x + ROOM + (px - shard.left) * SHARD_SCALE,
    shard.y + ROOM + (shard.top - py) * SHARD_SCALE,
  ] as const;

/** The shard's box in the mark's own units: its centre and its width. */
export function shardBox(shard: PackedShard) {
  const room = ROOM / SHARD_SCALE;
  const w = shard.w / SHARD_SCALE;
  const h = shard.h / SHARD_SCALE;
  return {
    x: shard.left - room + w / 2,
    y: shard.top + room - h / 2,
    w,
  };
}
