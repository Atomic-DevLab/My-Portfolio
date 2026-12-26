/*
  The cutting room of the film that is cut to a song (song.mjs, D43):

    node scripts/film/cut.mjs [film.mp4 ...]

  Every picture goes through the second camera (song.mjs, `camera`), which
  zooms and travels over it with a shutter of its own, then through the
  browser's H.264 encoder; the song goes through its AAC encoder, and
  mp4.mjs packs both. The pictures are twice as large as the film, so a
  zoom shows more detail instead of larger pixels.

    RATE=16             megabits per second. RATE=45,16 with two names makes
                        both in one go: reading the pictures is what is slow
    FROM=32 TO=40       only between these beats
    SHEET=look.jpg      no film: what is there, side by side (COLS, WIDE), of
                        every shot each EVERY=8th picture
    STORY=song2         another storyboard: song2.mjs
*/
import {
  createReadStream,
  existsSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import http from "node:http";
import { launch } from "../verify/cdp.mjs";
import { beatOf, FPS, pictureOf, SONG } from "./beat.mjs";
import { mp4 } from "./mp4.mjs";

const STORY = process.env.STORY ?? "song";
const story = await import(`./${STORY}.mjs`);
const { camera, folder, PICTURE, shots, signs, sound } = story;
const outs = process.argv.slice(2);
if (!outs.length) outs.push(`.verify/film/the-dossier-${STORY}.mp4`);
const SHEET = process.env.SHEET;
const EVERY = Number(process.env.EVERY ?? 1);
const FOLDER = process.env.IN ?? `${folder ?? ".verify/film/song"}/frames`;
const RATES = (process.env.RATE ?? "16").split(",").map((rate) => rate * 1e6);
if (outs.length !== RATES.length)
  throw new Error("Give one name for each rate.");
const [from, to] = [
  Number(process.env.FROM ?? 0),
  Number(process.env.TO ?? SONG.beats),
];
const { size = { w: 1920, h: 1080 } } = story;
/** How often the second camera's shutter looks at a picture. */
const LOOKS = 16;

/** Which file shows a picture of the film; a still serves its whole shot. */
const have = new Set(readdirSync(FOLDER));
const list = [];
for (let k = pictureOf(from); k < pictureOf(to); k++) {
  const shot = shots.find(
    (one) => k >= pictureOf(one.from) && k < pictureOf(one.to),
  );
  const file = shot.still
    ? `still-${shot.name}.png`
    : `${String(k).padStart(5, "0")}.png`;
  if (!have.has(file)) {
    if (SHEET) continue;
    throw new Error(`Picture ${k} (${shot.name}) is missing.`);
  }
  if (SHEET && (k - pictureOf(shot.from)) % EVERY) continue;
  // The camera at each moment the shutter is open. It never sees across a
  // cut: both ends stay inside the shot.
  const beat = (at) =>
    Math.min(shot.to - 1e-4, Math.max(shot.from, beatOf(at)));
  const times = Array.from({ length: LOOKS }, (_, i) =>
    beat(k + ((i + 0.5) / LOOKS - 0.5) * 0.5),
  );
  const looks = times.map((when) => {
    const { x, y, zoom, roll } = camera(when);
    return [x, y, zoom, roll];
  });
  // The page scrolls meanwhile: by how much of the picture's height.
  const { scroll = () => 0 } = shot;
  const slides = times.map(
    (when) => (scroll(when) - scroll(beat(k))) / PICTURE.height,
  );
  const { bars, level, slice = 0 } = camera(beat(k));
  const words = signs?.(beat(k)) ?? [];
  list.push({ k, file, looks, slides, bars, level, slice, words });
}

/** Runs in the browser. */
async function develop({
  list,
  size,
  FPS,
  RATES,
  sheet,
  sound,
  FACES,
  header,
}) {
  const { w, h } = size;
  const canvas = new OffscreenCanvas(w, h);
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  gl.getExtension("EXT_color_buffer_float");
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");

  const program = (body, looks = 1) => {
    const made = gl.createProgram();
    for (const [type, source] of [
      [
        gl.VERTEX_SHADER,
        `#version 300 es
        void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`,
      ],
      [
        gl.FRAGMENT_SHADER,
        `#version 300 es
        precision highp float;
        precision highp int;
        uniform sampler2D uMap;
        uniform vec4 uLook[${looks}];
        uniform float uSlide[${looks}];
        uniform vec2 uEdge;   // the bars, the level
        uniform vec2 uSlice;  // how far slices of it are out of place, which
        out vec4 color;
        const vec2 SIZE = vec2(${w}., ${h}.);
        vec3 value(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 1e-6), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
        /** A finished pixel: light, bars, and from light to colour values. */
        vec3 done(ivec2 at) {
          vec3 c = texelFetch(uMap, at, 0).rgb;
          float bar = uEdge.x * SIZE.y;
          float y = float(at.y);
          c *= clamp(y + 1. - bar, 0., 1.) * clamp(SIZE.y - bar - y, 0., 1.);
          return value(clamp(c * uEdge.y, 0., 1.));
        }
        float dither(ivec2 at) {
          int order[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
          return (float(order[(at.y & 3) * 4 + (at.x & 3)]) + .5) / 16.;
        }
        void main() { ivec2 here = ivec2(gl_FragCoord.xy); ${body} }`,
      ],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    if (!gl.getProgramParameter(made, gl.LINK_STATUS))
      throw new Error(
        gl
          .getAttachedShaders(made)
          .map((one) => gl.getShaderInfoLog(one))
          .join("\n"),
      );
    return { made, at: (name) => gl.getUniformLocation(made, name) };
  };

  const LOOKS = list[0].looks.length;
  const HEADER = String(header);
  // Each look falls on another part of the pixel, so together they also
  // smooth every edge.
  const look = program(
    `
    vec3 sum = vec3(0.);
    vec2 p = gl_FragCoord.xy - SIZE / 2.;
    for (int i = 0; i < ${LOOKS}; i++) {
      vec4 l = uLook[i];
      float c = cos(l.w), s = sin(l.w);
      for (int k = 0; k < 2; k++) {
        vec2 off = fract(vec2(.7548777, .5698403) * float(i * 2 + k) + .5) - .5;
        vec2 q = mat2(c, s, -s, c) * (p + off) / SIZE / l.z;
        vec2 at = l.xy + q;
        float band = floor(at.y * 13.) + uSlice.y;
        float where = fract(sin(band * 91.7) * 4375.5) - .5;
        at.x += uSlice.x * where * step(.18, abs(where));
        // The page's header stands still while the page scrolls.
        at.y += uSlide[i] * step(${HEADER}, at.y);
        sum += texture(uMap, at, -1.).rgb;
      }
    }
    color = vec4(sum / ${LOOKS * 2}., 1.);`,
    LOOKS,
  );
  // Film keeps brightness and colour apart, colour at half the size, by the
  // standard for HD (BT.709). Four values fit into each pixel read back.
  const bright = program(`
    vec4 four;
    for (int i = 0; i < 4; i++) {
      ivec2 at = ivec2(here.x * 4 + i, here.y);
      four[i] = floor(16. + 219. * dot(done(at), vec3(.2126, .7152, .0722)) + dither(at)) / 255.;
    }
    color = four;`);
  const tint = program(`
    vec4 four;
    bool red = here.y >= ${h / 2};
    vec3 k = red ? vec3(.5, -.454153, -.045847) : vec3(-.114572, -.385428, .5);
    for (int i = 0; i < 4; i++) {
      ivec2 at = ivec2(here.x * 4 + i, red ? here.y - ${h / 2} : here.y) * 2;
      vec3 c = (done(at) + done(at + ivec2(1, 0)) + done(at + ivec2(0, 1)) + done(at + ivec2(1, 1))) / 4.;
      four[i] = floor(128.5 + 224. * dot(c, k)) / 255.;
    }
    color = four;`);
  const plain = program(
    "color = vec4(done(ivec2(here.x, int(SIZE.y) - 1 - here.y)), 1.);",
  );

  /* The signs: words and marks drawn over the picture (signs.mjs). */
  const over = program(`
    vec4 c = texelFetch(uMap, here, 0);
    vec3 v = c.rgb / max(c.a, 1e-4);
    vec3 l = mix(v / 12.92, pow((v + .055) / 1.055, vec3(2.4)), step(.04045, v));
    color = vec4(l * c.a, c.a);`);
  const board = new OffscreenCanvas(w, h);
  const chalk = board.getContext("2d");
  const written = gl.createTexture();
  if (list.some(({ words }) => words.length))
    for (const [name, file] of Object.entries(FACES)) {
      const face = new FontFace(name, `url(/font/${file})`, {
        weight: "100 900",
      });
      document.fonts.add(await face.load());
    }
  function write(words) {
    if (!words.length) return;
    chalk.clearRect(0, 0, w, h);
    for (const one of words) {
      const { x, y, ink = "#fff", fade = 1, open = 1 } = one;
      chalk.save();
      chalk.globalAlpha = fade;
      chalk.fillStyle = ink;
      if (one.box) {
        // A plain shape: a line, a square.
        const [bw, bh] = one.box;
        chalk.fillRect(x, y, bw * open, bh);
      } else {
        const { size = 20, face = "Orbitron", weight = 500, gap = 0.18 } = one;
        chalk.font = `${weight} ${size}px ${face}`;
        chalk.letterSpacing = `${size * gap}px`;
        chalk.textBaseline = "alphabetic";
        const long = chalk.measureText(one.text).width - size * gap;
        const from = x - long * (one.side ?? 0);
        // It comes out from behind its own edge.
        chalk.beginPath();
        chalk.rect(from - 4, y - size * 1.1, (long + 8) * open, size * 1.5);
        chalk.clip();
        chalk.fillText(one.text, from, y);
      }
      chalk.restore();
    }
    gl.bindTexture(gl.TEXTURE_2D, written);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, board);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    pass(over, written, light, { bars: 0, level: 1, slice: 0, k: 0 });
    gl.disable(gl.BLEND);
  }

  const target = (format, width, height, kind) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      format,
      width,
      height,
      0,
      gl.RGBA,
      kind,
      null,
    );
    for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, name, gl.NEAREST);
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0,
    );
    return { texture, frame, width, height };
  };
  const light = target(gl.RGBA16F, w, h, gl.HALF_FLOAT);
  const luma = target(gl.RGBA8, w / 4, h, gl.UNSIGNED_BYTE);
  const chroma = target(gl.RGBA8, w / 8, h, gl.UNSIGNED_BYTE);

  let picture = null;
  let shown = null;
  /** Puts a picture on the graphics card, as light, with smaller copies. */
  function mount(bitmap, file) {
    if (shown === file) return;
    shown = file;
    if (picture) gl.deleteTexture(picture.texture);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.SRGB8_ALPHA8,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      bitmap,
    );
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, name, gl.CLAMP_TO_EDGE);
    if (sharp)
      gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    picture = { texture };
  }
  const pass = (one, map, into, item) => {
    gl.useProgram(one.made);
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.bindFramebuffer(gl.FRAMEBUFFER, into?.frame ?? null);
    gl.viewport(0, 0, into?.width ?? w, into?.height ?? h);
    gl.uniform2f(one.at("uEdge"), item.bars, item.level);
    gl.uniform2f(one.at("uSlice"), item.slice * 0.12, item.k >> 1);
    if (one === look) {
      gl.uniform4fv(one.at("uLook"), item.looks.flat());
      gl.uniform1fv(one.at("uSlide"), item.slides);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  // As an image, not with fetch: the browser would keep every file it fetched
  // on the disk until the end, and all of them together are 16 GB.
  const load = async (file) => {
    const image = new Image();
    image.src = `/frame/${file}`;
    await image.decode();
    return createImageBitmap(image, { colorSpaceConversion: "none" });
  };
  /** Pictures on their way; a file that serves many is fetched once. */
  const soon = [];
  let last = { file: null, bitmap: null };
  let asked = 0;
  const next = async () => {
    while (soon.length < 6 && asked < list.length) {
      const { file } = list[asked];
      if (file !== last.file) last = { file, bitmap: load(file) };
      soon.push(last);
      asked += 1;
    }
    return soon.shift();
  };

  if (sheet) {
    const { cols, wide } = sheet;
    const tall = Math.round((wide * h) / w);
    const page = new OffscreenCanvas(
      cols * (wide + 4),
      Math.ceil(list.length / cols) * (tall + 18),
    );
    const pen = page.getContext("2d");
    pen.fillStyle = "#334";
    pen.fillRect(0, 0, page.width, page.height);
    pen.fillStyle = "#fff";
    pen.font = "12px Arial";
    for (const [i, item] of list.entries()) {
      const one = await next();
      mount(await one.bitmap, one.file);
      pass(look, picture.texture, light, item);
      write(item.words);
      pass(plain, light.texture, null, item);
      const x = (i % cols) * (wide + 4);
      const y = Math.floor(i / cols) * (tall + 18);
      pen.drawImage(canvas, x, y + 14, wide, tall);
      pen.fillText(item.name, x + 2, y + 11);
    }
    const blob = await page.convertToBlob({ type: "image/jpeg", quality: 0.9 });
    await fetch("/out/sheet", { method: "POST", body: blob });
    return null;
  }

  /* --- The film --------------------------------------------------------- */
  let failed = null;
  const collect = () => {
    const kept = { setup: null, chunks: [] };
    return {
      kept,
      output(chunk, meta) {
        if (meta?.decoderConfig?.description && !kept.setup) {
          const { description } = meta.decoderConfig;
          kept.setup = [...new Uint8Array(description.buffer ?? description)];
        }
        const data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        kept.chunks.push({
          data,
          key: chunk.type === "key",
          at: chunk.timestamp,
        });
      },
      error: (error) => (failed = error),
    };
  };
  const films = RATES.map((bitrate) => {
    const seen = collect();
    const video = new VideoEncoder(seen);
    video.configure({
      codec: "avc1.64002a",
      width: w,
      height: h,
      framerate: FPS,
      bitrate,
      bitrateMode: "variable",
      latencyMode: "quality",
      avc: { format: "avc" },
    });
    return { seen, video };
  });
  const plane = new Uint8Array(w * h * 1.5);
  const colours = new Uint8Array((w / 2) * h);
  for (const [i, item] of list.entries()) {
    if (failed) throw failed;
    const one = await next();
    const bitmap = await one.bitmap;
    mount(bitmap, one.file);
    if (soon[0] !== one && last !== one) bitmap.close();
    pass(look, picture.texture, light, item);
    write(item.words);
    pass(bright, light.texture, luma, item);
    gl.readPixels(0, 0, w / 4, h, gl.RGBA, gl.UNSIGNED_BYTE, plane);
    pass(tint, light.texture, chroma, item);
    gl.readPixels(0, 0, w / 8, h, gl.RGBA, gl.UNSIGNED_BYTE, colours);
    plane.set(colours, w * h);
    const frame = new VideoFrame(plane, {
      format: "I420",
      codedWidth: w,
      codedHeight: h,
      timestamp: Math.round((i * 1e6) / FPS),
      duration: Math.round(1e6 / FPS),
      colorSpace: {
        primaries: "bt709",
        transfer: "bt709",
        matrix: "bt709",
        fullRange: false,
      },
    });
    for (const { video } of films)
      video.encode(frame, { keyFrame: i % FPS === 0 });
    frame.close();
    while (films.some(({ video }) => video.encodeQueueSize > 8))
      await new Promise((done) => setTimeout(done, 2));
  }
  for (const { video } of films) await video.flush();

  /* --- The song ---------------------------------------------------------- */
  const heard = collect();
  const RATE_OF_SOUND = 48000;
  const samples = new Float32Array(await (await fetch("/sound")).arrayBuffer());
  const start = Math.round(sound.start * RATE_OF_SOUND);
  const count = Math.round((list.length / FPS) * RATE_OF_SOUND);
  const audio = new AudioEncoder(heard);
  audio.configure({
    codec: "mp4a.40.2",
    sampleRate: RATE_OF_SOUND,
    numberOfChannels: 2,
    bitrate: 192000,
  });
  const BLOCK = 4800;
  for (let at = 0; at < count; at += BLOCK) {
    const long = Math.min(BLOCK, count - at);
    const data = new Float32Array(long * 2);
    for (let i = 0; i < long; i++) {
      const time = (start + at + i) / RATE_OF_SOUND;
      const up = Math.min(1, (at + i) / RATE_OF_SOUND / sound.fadeIn);
      const [a, z] = sound.fadeOut;
      const down = Math.min(1, Math.max(0, (z - time) / (z - a)));
      // A little quieter than the file: the encoder needs room at the top.
      const level = 0.92 * up * down * down;
      for (const side of [0, 1])
        data[side * long + i] =
          (samples[(start + at + i) * 2 + side] ?? 0) * level;
    }
    const block = new AudioData({
      format: "f32-planar",
      sampleRate: RATE_OF_SOUND,
      numberOfFrames: long,
      numberOfChannels: 2,
      timestamp: Math.round((at * 1e6) / RATE_OF_SOUND),
      data,
    });
    audio.encode(block);
    block.close();
  }
  await audio.flush();
  if (failed) throw failed;

  const hand = async (name, { kept }) => {
    await fetch(`/out/${name}`, {
      method: "POST",
      body: new Blob(kept.chunks.map(({ data }) => data)),
    });
    return {
      setup: kept.setup,
      frames: kept.chunks.map(({ key, at, data }) => ({
        key,
        at,
        size: data.length,
      })),
    };
  };
  const videos = [];
  for (const [i, { seen }] of films.entries())
    videos.push(await hand(`video-${i}`, seen));
  return { videos, audio: await hand("audio", heard) };
}

const made = {};
const server = http.createServer((request, response) => {
  const file = /^\/frame\/([\w-]+\.png)$/.exec(request.url)?.[1];
  if (file) {
    response.writeHead(200, {
      "content-type": "image/png",
      "cache-control": "no-store",
    });
    createReadStream(`${FOLDER}/${file}`).pipe(response);
  } else if (request.url.startsWith("/font/")) {
    const font = request.url.slice(6).replace(/[^\w.]/g, "");
    response.writeHead(200, { "content-type": "font/woff2" });
    createReadStream(new URL(`../../src/fonts/${font}`, import.meta.url)).pipe(
      response,
    );
  } else if (request.method === "POST") {
    const parts = [];
    request.on("data", (part) => parts.push(part));
    request.on("end", () => {
      made[request.url.split("/").at(-1)] = Buffer.concat(parts);
      response.end();
    });
  } else if (request.url === "/sound" && existsSync(sound.file))
    createReadStream(sound.file).pipe(response);
  else {
    response.writeHead(200, { "content-type": "text/html" });
    response.end("<!doctype html>");
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));

const page = await launch({ gpu: true });
try {
  const began = Date.now();
  await page.goto(`http://127.0.0.1:${server.address().port}/`, 100);
  const given = {
    list: list.map((item) => ({
      ...item,
      name: `${beatOf(item.k).toFixed(2)}`,
    })),
    size,
    FPS,
    RATES,
    header: story.header ?? 0.09,
    FACES: { Jura: "title.woff2", Orbitron: "orbitron.woff2" },
    sheet: SHEET && {
      cols: Number(process.env.COLS ?? 6),
      wide: Number(process.env.WIDE ?? 340),
    },
    sound: {
      start: pictureOf(from) / FPS,
      fadeIn: sound.fadeIn,
      fadeOut: sound.fadeOut,
    },
  };
  const film = await page.eval(`(${develop})(${JSON.stringify(given)})`);
  if (SHEET) {
    writeFileSync(SHEET, made.sheet);
    console.log(`${SHEET}: ${list.length} pictures`);
  } else {
    for (const [i, video] of film.videos.entries()) {
      const file = mp4({
        ...{ width: size.w, height: size.h, fps: FPS },
        setup: video.setup,
        frames: video.frames.map((one) => ({
          ...one,
          at: Math.round((one.at * FPS) / 1e6),
        })),
        body: made[`video-${i}`],
        sound: {
          ...film.audio,
          body: made.audio,
          rate: 48000,
          // Most AAC encoders put silence before the sound. The browser's
          // takes it off again (measured: the first sample is the song's).
          skip: 0,
        },
      });
      writeFileSync(outs[i], file);
      console.log(
        `${outs[i]}: ${(list.length / FPS).toFixed(1)} s, ${(file.length / 1e6).toFixed(1)} MB, ${((file.length * 8 * FPS) / list.length / 1e6).toFixed(1)} Mbit/s`,
      );
    }
    console.log(`made in ${((Date.now() - began) / 1000).toFixed(0)} s`);
  }
} finally {
  await page.close();
  server.close();
  server.closeAllConnections();
}
