import { MARK_MARGIN, SIGNAL_SHARD, TALOS_HEIGHT, TALOS_SHARDS } from "./mark";

const r = (value: number) => Math.round(value * 10000) / 10000;

/**
 * The Station Point's still: the mark as the station point sees it,
 * locked, framed exactly as the 3D camera frames it (fitted to the width
 * or the height, whichever is tighter). Server-rendered, no three.js:
 * shown without JavaScript, without WebGL, and in reduced motion.
 * Decorative.
 */
export function StationPoster({ className }: { className?: string }) {
  const halfWidth = MARK_MARGIN;
  const halfHeight = (TALOS_HEIGHT / 2) * MARK_MARGIN;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={`${-halfWidth} ${-halfHeight} ${2 * halfWidth} ${2 * halfHeight}`}
      preserveAspectRatio="xMidYMid meet"
      className={className}
    >
      {TALOS_SHARDS.map((shard, index) => (
        <path
          key={index}
          d={`M${shard.map(([u, v]) => `${r(u)} ${r(-v)}`).join("L")}Z`}
          className={index === SIGNAL_SHARD ? "fill-accent" : "fill-bone"}
        />
      ))}
    </svg>
  );
}
