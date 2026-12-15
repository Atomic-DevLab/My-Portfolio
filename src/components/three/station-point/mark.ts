import { TALOS_HEIGHT, TALOS_SHARDS } from "./talos-shards";

/*
  The mark the Station Point is built from, and the facts both the 3D
  scene and its still poster need. No three.js here, so the server can
  render the poster without it.
*/

export { TALOS_HEIGHT, TALOS_SHARDS };

/** The largest shards are the mark's frame; the rest are fragments. */
export const FRAME_SHARDS = 8;

/** The fragment that turns red when the mark locks: the small one flying
 * off the mark's right side. */
export const SIGNAL_SHARD = (() => {
  let signal = -1;
  let rightmost = -Infinity;
  TALOS_SHARDS.forEach((shard, index) => {
    if (index < FRAME_SHARDS || index > FRAME_SHARDS + 14) return;
    const cx = shard.reduce((sum, p) => sum + p[0], 0) / shard.length;
    if (cx > rightmost) {
      rightmost = cx;
      signal = index;
    }
  });
  return signal;
})();

export const VERTEX_COUNT = TALOS_SHARDS.reduce(
  (sum, shard) => sum + shard.length,
  0,
);

/** Room round the mark in its viewport, as a factor of its size. */
export const MARK_MARGIN = 1.5;

/**
 * The mark's box at the station point inside a viewport of this size:
 * it is fitted to the width or the height, whichever is tighter (the
 * scene's camera and the poster's SVG frame it the same way).
 */
export function markBox(width: number, height: number) {
  const aspect = width / height;
  const halfHeight = Math.max(
    (TALOS_HEIGHT / 2) * MARK_MARGIN,
    MARK_MARGIN / aspect,
  );
  const scale = height / 2 / halfHeight;
  return { width: 2 * scale, height: TALOS_HEIGHT * scale, halfHeight };
}
