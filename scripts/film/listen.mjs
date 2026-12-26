/*
  Listens to a song for a film that is cut to it (song.mjs):

    node scripts/film/listen.mjs <song.mp3> [out folder]

  The browser decodes the file, and what follows is arithmetic: how loud the
  bass is at every picture of the film, and when a drum is struck. It writes
  beat.json (that, for the part of the song the film uses) and sound.f32
  (that part itself, as plain samples, which encode.mjs puts in the film).

  The song is the owner's own file and stays out of the repository.
*/
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import http from "node:http";
import { launch } from "../verify/cdp.mjs";
import { FPS, LENGTH, SONG } from "./beat.mjs";

const [file, out = ".verify/film/song"] = process.argv.slice(2);
if (!file) throw new Error("Which song? Give its file.");
const RATE = 48000;
mkdirSync(out, { recursive: true });

/* --- Decoding -------------------------------------------------------------- */
const sides = {};
const server = http.createServer((request, response) => {
  if (request.method === "POST") {
    const parts = [];
    request.on("data", (part) => parts.push(part));
    request.on("end", () => {
      const all = Buffer.concat(parts);
      sides[request.url.slice(1)] = new Float32Array(
        all.buffer.slice(all.byteOffset, all.byteOffset + all.length),
      );
      response.end();
    });
  } else if (request.url === "/song") response.end(readFileSync(file));
  else {
    response.writeHead(200, { "content-type": "text/html" });
    response.end("<!doctype html>");
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const page = await launch();
try {
  await page.goto(`http://127.0.0.1:${server.address().port}/`, 50);
  await page.eval(`(async () => {
    const context = new OfflineAudioContext(2, 48000, ${RATE});
    const song = await context.decodeAudioData(
      await (await fetch("/song")).arrayBuffer());
    const from = Math.round(${SONG.from} * ${RATE});
    const count = Math.round(${LENGTH} * ${RATE});
    for (const [name, side] of [["left", 0], ["right", song.numberOfChannels - 1]])
      await fetch("/" + name, {
        method: "POST",
        body: song.getChannelData(side).slice(from, from + count).buffer,
      });
  })()`);
} finally {
  await page.close();
  server.close();
  server.closeAllConnections();
}

/* --- Listening ------------------------------------------------------------- */
const { left, right } = sides;
const mono = left.map((value, i) => (value + right[i]) / 2);

/** Only what lies between two pitches (two simple filters, one each way, so
 *  nothing is late), and how loud that is, every millisecond. */
function band(low, high) {
  const pass = (from, step, cut, keep) => {
    const k = 1 - Math.exp((-2 * Math.PI * cut) / RATE);
    const made = new Float32Array(from.length);
    let slow = 0;
    for (let i = step > 0 ? 0 : from.length - 1; i in from; i += step) {
      slow += k * (from[i] - slow);
      made[i] = keep === "low" ? slow : from[i] - slow;
    }
    return made;
  };
  let sound = mono;
  for (const step of [1, -1, 1, -1]) {
    sound = pass(sound, step, high, "low");
    sound = pass(sound, step, low, "high");
  }
  const size = RATE / 1000;
  return Float32Array.from(
    { length: Math.floor(sound.length / size) },
    (_, i) =>
      Math.sqrt(
        sound
          .subarray(i * size, (i + 1) * size)
          .reduce((sum, value) => sum + value * value, 0) / size,
      ),
  );
}
const level = (sound, from, to) => {
  const part = sound.subarray(Math.max(0, from), Math.max(1, to));
  return part.reduce((sum, value) => sum + value, 0) / Math.max(1, part.length);
};

const bass = band(30, 120);
const drum = band(60, 200);
const snap = band(1800, 7000);
const top = Math.max(
  ...Array.from({ length: Math.floor(bass.length / 50) }, (_, i) =>
    level(bass, i * 50, i * 50 + 50),
  ),
);

/** Strikes: moments where a band jumps well above what it just was. */
function strikes(sound, most, gap = 110) {
  const rise = Float32Array.from(sound, (_, i) =>
    Math.max(0, level(sound, i, i + 14) - level(sound, i - 45, i - 4)),
  );
  const high = [...rise].sort((a, b) => b - a)[Math.floor(rise.length * 0.004)];
  const found = [];
  rise.forEach((value, i) => {
    if (value < high * most) return;
    for (let k = Math.max(0, i - gap); k <= i + gap; k++)
      if (rise[k] > value || (rise[k] === value && k < i)) return;
    found.push({ at: i / 1000, power: Math.min(1, value / high) });
  });
  return found;
}

const beat = 60 / SONG.bpm;
const near = ({ at, power }) => ({
  beat: Number((at / beat).toFixed(3)),
  power: Number(power.toFixed(2)),
});
const heard = {
  /** 0 to 1, for every picture of the film. */
  bass: Array.from({ length: Math.ceil(LENGTH * FPS) }, (_, i) => {
    const at = (i / FPS) * 1000;
    return Number(Math.min(1, level(bass, at - 20, at + 25) / top).toFixed(3));
  }),
  kicks: strikes(drum, 0.42).map(near),
  snares: strikes(snap, 0.42).map(near),
};
writeFileSync(`${out}/beat.json`, JSON.stringify(heard));
const both = new Float32Array(left.length * 2);
left.forEach((value, i) => {
  both[i * 2] = value;
  both[i * 2 + 1] = right[i];
});
writeFileSync(`${out}/sound.f32`, Buffer.from(both.buffer));

console.log(
  `${(left.length / RATE).toFixed(2)} s of sound from ${SONG.from} s, ${heard.kicks.length} kicks, ${heard.snares.length} snares`,
);
if (process.env.SHOW)
  for (const name of ["kicks", "snares"])
    for (let bar = 0; bar * 4 < LENGTH / beat; bar++)
      console.log(
        name.padEnd(6),
        String(bar).padStart(2),
        heard[name]
          .filter((hit) => Math.floor((hit.beat + 0.05) / 4) === bar)
          .map((hit) => `${(hit.beat - bar * 4).toFixed(2)}(${hit.power})`)
          .join(" "),
      );
