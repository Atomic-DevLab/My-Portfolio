import { headStill } from "./posters";

/*
  The home page's head as a still (D37, D38): a picture of the live one,
  sharp and with nothing behind it, in the same place in the slot
  (space.css). It is in the server's HTML, so it is among the first things
  on screen; the live space takes its place unnoticed, and where that
  cannot run it stays. scripts/space/build-posters.mjs makes both files.
*/
export function HeadStill() {
  return (
    <picture data-space-still className="head-still">
      <source media="(min-width: 64rem)" srcSet={headStill.wide} />
      {/* A plain <img>: the file already has the size it is shown at. */}
      <img
        src={headStill.tall}
        alt=""
        width={1000}
        height={1000}
        fetchPriority="high"
        decoding="async"
      />
    </picture>
  );
}
