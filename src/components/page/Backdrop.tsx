import { posters } from "@/components/space/posters";
import { stationFor } from "@/components/space/world";

/**
 * What stands behind a page until the live space does (D37): that page's
 * own view of the space, as a small, soft picture (6 to 9 KB). It is in the
 * server's HTML, so the room is there from the first paint, and when the
 * live space arrives it looks like the camera pulling into focus. Where the
 * space cannot run, it stays. Its place is set in src/app/space.css.
 *
 * Decoration: no alternative text, ignores the pointer, not printed.
 */
export function Backdrop({ path }: { path: string }) {
  const { wide, tall } = posters[stationFor(path).id];
  return (
    <picture className="contents">
      <source media="(width >= 64rem)" srcSet={wide} />
      {/* A plain <img>: the file is already the size it is shown at. */}
      <img
        src={tall}
        alt=""
        decoding="async"
        data-space-flat
        className="space-poster hud-print-hidden"
      />
    </picture>
  );
}
