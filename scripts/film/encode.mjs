/*
  Makes the film out of its pictures (record.mjs):

    node scripts/film/encode.mjs [frames folder] [film.mp4]

  The browser brings a video encoder along (WebCodecs), so nothing has to be
  installed: the pictures go through it as H.264, which every site and phone
  plays, and mp4.mjs packs what comes out into a file.

    RATE=40     megabits per second
    FADE=0.8    seconds of fade to black at the end
*/
import { createReadStream, readdirSync, writeFileSync } from "node:fs";
import http from "node:http";
import { join } from "node:path";
import { launch } from "../verify/cdp.mjs";
import { mp4 } from "./mp4.mjs";

const [folder = ".verify/film/frames", out = ".verify/film/film.mp4"] =
  process.argv.slice(2);
const FPS = 60;
const RATE = Number(process.env.RATE ?? 40) * 1e6;
const FADE = Number(process.env.FADE ?? 0.8);
const names = readdirSync(folder)
  .filter((name) => name.endsWith(".png"))
  .sort();

/** Runs in the browser: every picture in, compressed frames out. */
async function encode({ count, FPS, RATE, FADE }) {
  const load = async (index) =>
    createImageBitmap(await (await fetch(`/frame/${index}`)).blob());
  const first = await load(0);
  const { width, height } = first;
  const canvas = new OffscreenCanvas(width, height);
  const pen = canvas.getContext("2d", { willReadFrequently: true });

  const config = {
    // High profile, level 4.2: 1080p at 60 pictures a second.
    codec: "avc1.64002a",
    width,
    height,
    framerate: FPS,
    bitrate: RATE,
    bitrateMode: "variable",
    latencyMode: "quality",
    hardwareAcceleration: "no-preference",
    avc: { format: "avc" },
  };
  const { supported } = await VideoEncoder.isConfigSupported(config);
  if (!supported) throw new Error("this browser cannot make this film");

  const chunks = [];
  let setup = null;
  let failed = null;
  const encoder = new VideoEncoder({
    output(chunk, meta) {
      if (meta?.decoderConfig?.description && !setup)
        setup = [...new Uint8Array(meta.decoderConfig.description)];
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      chunks.push({
        data,
        key: chunk.type === "key",
        at: Math.round((chunk.timestamp * FPS) / 1e6),
      });
    },
    error: (error) => (failed = error),
  });
  encoder.configure(config);

  /* A film stores brightness and colour, not red, green and blue. The
     conversion is written out here, by the standard for HD (BT.709), so no
     player shows the blacks grey or the red orange. Brightness gets a fixed
     pattern finer than one step, or the dark gradients would show bands. */
  const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
    (value) => (value + 0.5) / 16,
  );
  const half = { w: width / 2, h: height / 2 };
  const plane = new Uint8Array(width * height * 1.5);
  const red = width * height + half.w * half.h;
  const blue = width * height;
  function convert(rgba, level) {
    const kr = (0.2126 * 219 * level) / 255;
    const kg = (0.7152 * 219 * level) / 255;
    const kb = (0.0722 * 219 * level) / 255;
    for (let y = 0, i = 0, o = 0; y < height; y++) {
      const row = (y & 3) << 2;
      for (let x = 0; x < width; x++, i += 4, o++)
        plane[o] =
          16 +
          kr * rgba[i] +
          kg * rgba[i + 1] +
          kb * rgba[i + 2] +
          DITHER[row | (x & 3)];
    }
    const scale = (224 * level) / 255 / 4;
    for (let y = 0, o = 0; y < half.h; y++)
      for (let x = 0; x < half.w; x++, o++) {
        const a = (2 * y * width + 2 * x) * 4;
        const b = a + width * 4;
        const r = rgba[a] + rgba[a + 4] + rgba[b] + rgba[b + 4];
        const g = rgba[a + 1] + rgba[a + 5] + rgba[b + 1] + rgba[b + 5];
        const l = rgba[a + 2] + rgba[a + 6] + rgba[b + 2] + rgba[b + 6];
        plane[blue + o] =
          128.5 + scale * (-0.114572 * r - 0.385428 * g + 0.5 * l);
        plane[red + o] =
          128.5 + scale * (0.5 * r - 0.454153 * g - 0.045847 * l);
      }
  }

  const soon = [];
  for (let index = 0; index < count; index++) {
    if (failed) throw failed;
    while (soon.length < 6 && index + soon.length < count)
      soon.push(load(index + soon.length));
    const picture = await soon.shift();
    pen.drawImage(picture, 0, 0);
    picture.close();
    const left = (count - 1 - index) / FPS;
    const u = FADE > 0 ? Math.min(1, left / FADE) : 1;
    convert(pen.getImageData(0, 0, width, height).data, u * u * (3 - 2 * u));
    const frame = new VideoFrame(plane, {
      format: "I420",
      codedWidth: width,
      codedHeight: height,
      timestamp: Math.round((index * 1e6) / FPS),
      duration: Math.round(1e6 / FPS),
      colorSpace: {
        primaries: "bt709",
        transfer: "bt709",
        matrix: "bt709",
        fullRange: false,
      },
    });
    encoder.encode(frame, { keyFrame: index % (FPS * 2) === 0 });
    frame.close();
    while (encoder.encodeQueueSize > 8)
      await new Promise((done) => setTimeout(done, 2));
    if (index % 300 === 299) document.title = `${index + 1}`;
  }
  await encoder.flush();
  if (failed) throw failed;

  // Handed over in the order they were encoded in.
  const lengths = chunks.map(({ data }) => data.length);
  await fetch("/film", {
    method: "POST",
    body: new Blob(chunks.map(({ data }) => data)),
  });
  return {
    width,
    height,
    setup,
    frames: chunks.map(({ key, at }, i) => ({ key, at, size: lengths[i] })),
  };
}

let body = Buffer.alloc(0);
const server = http.createServer((request, response) => {
  const index = /^\/frame\/(\d+)$/.exec(request.url)?.[1];
  if (index !== undefined) {
    response.writeHead(200, { "content-type": "image/png" });
    createReadStream(join(folder, names[Number(index)])).pipe(response);
  } else if (request.method === "POST") {
    const parts = [];
    request.on("data", (part) => parts.push(part));
    request.on("end", () => {
      body = Buffer.concat(parts);
      response.end();
    });
  } else {
    response.writeHead(200, { "content-type": "text/html" });
    response.end("<!doctype html><title>0</title>");
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));

const page = await launch({ gpu: true });
try {
  const began = Date.now();
  await page.goto(`http://127.0.0.1:${server.address().port}/`, 100);
  const film = await page.eval(
    `(${encode})(${JSON.stringify({ count: names.length, FPS, RATE, FADE })})`,
  );
  const file = mp4({ ...film, body, fps: FPS });
  writeFileSync(out, file);
  console.log(
    `${out}: ${film.width}x${film.height}, ${(names.length / FPS).toFixed(1)} s, ${(file.length / 1e6).toFixed(1)} MB, ${((file.length * 8 * FPS) / names.length / 1e6).toFixed(1)} Mbit/s, made in ${((Date.now() - began) / 1000).toFixed(0)} s`,
  );
} finally {
  await page.close();
  server.close();
  server.closeAllConnections();
}
