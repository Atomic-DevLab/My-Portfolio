import { solids } from "./posters";
import type { StationId } from "./world";

/*
  A page's solid thing as a still (D37, D42): a picture of the live one,
  sharp and with nothing behind it, in the same place in the slot
  (space.css). It is in the server's HTML, so it is among the first things
  on screen; the live space takes its place unnoticed, and where that
  cannot run it stays. scripts/space/build-posters.mjs makes the files.
*/
export function SolidStill({ of }: { of: StationId }) {
  const still = solids[of];
  if (!still) return null;
  return (
    <picture data-space-still className="solid-still">
      {still.wide !== still.tall && (
        <source media="(min-width: 64rem)" srcSet={still.wide} />
      )}
      {/* A plain <img>: the file already has the size it is shown at. */}
      <img
        src={still.tall}
        alt=""
        width={1000}
        height={1000}
        fetchPriority="high"
        decoding="async"
      />
    </picture>
  );
}
