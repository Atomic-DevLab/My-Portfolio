import type { CSSProperties } from "react";
import { posters, posterSlots } from "@/components/space/posters";
import { stationFor } from "@/components/space/world";

/**
 * What stands behind a page until the live space does (D37): that page's
 * own view of the space, as a small, soft picture (2 to 6 KB). It is in the
 * server's HTML, so the room is there from the first paint, and when the
 * live space arrives it looks like the camera pulling into focus. Where the
 * space cannot run, it stays. Its place is set in src/app/space.css: it
 * hangs from the page's slot, so the page's set does not move as the two
 * trade places.
 *
 * Decoration: no alternative text, ignores the pointer, not printed.
 */
export function Backdrop({ path }: { path: string }) {
  const { id } = stationFor(path);
  const { wide, tall } = posters[id];
  return (
    <picture className="contents">
      <source media="(width >= 40rem)" srcSet={wide} />
      {/* A plain <img>: the file is already the size it is shown at. */}
      <img
        src={tall}
        alt=""
        decoding="async"
        data-space-flat
        className="space-poster hud-print-hidden"
        style={{ ...hung("wide", id), ...hung("tall", id) } as CSSProperties}
      />
    </picture>
  );
}

/** Where a picture hangs, as CSS custom properties (space.css). */
function hung(shape: "wide" | "tall", id: keyof typeof posters) {
  const { size, x, y } = posterSlots[shape][id];
  const percent = (part: number) => `${(-100 * part).toFixed(2)}%`;
  return {
    [`--${shape}-size`]: size,
    [`--${shape}-at`]: `${percent(x)} ${percent(y)}`,
  };
}
