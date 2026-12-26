/*
  Puts the pictures of the shots a storyboard takes over from the first film
  (`kept`) where its own are, without a second copy on the disk:

    STORY=song2 node scripts/film/keep.mjs
*/
import { existsSync, linkSync, mkdirSync } from "node:fs";
import { pictureOf } from "./beat.mjs";

const { shots, folder } = await import(`./${process.env.STORY}.mjs`);
const OUT = process.env.OUT ?? `${folder}/frames`;
mkdirSync(OUT, { recursive: true });
let count = 0;
for (const shot of shots.filter(({ kept }) => kept)) {
  // (`kept: "song2"` takes them from that film instead.)
  const film = shot.kept === true ? "song" : shot.kept;
  const from = `.verify/film/${film}/frames`;
  for (let k = pictureOf(shot.from); k < pictureOf(shot.to); k++) {
    const name = `${String(k).padStart(5, "0")}.png`;
    if (existsSync(`${OUT}/${name}`)) continue;
    linkSync(`${from}/${name}`, `${OUT}/${name}`);
    count += 1;
  }
}
console.log(`${count} pictures kept`);
