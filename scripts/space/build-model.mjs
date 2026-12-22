// Packs the home page's 3D head for the space (src/components/space):
//
//   node scripts/space/build-model.mjs <folder with SciFiHelmet.gltf>
//
// The model is "SciFiHelmet" from the Khronos glTF sample assets, made by
// Michael Pavlovic and dedicated to the public domain (CC0 1.0). As
// published it is 30 MB; the space needs about half a megabyte of it:
//
//   head.bin           the shape: vertices welded, in whole numbers, each
//                      stored as its step from the last one, then gzipped.
//                      model.ts reads it.
//   head-shape*.avif   red and green: the normal map. Blue: roughness.
//   head-skin*.avif    red: how light the material is. Green: metal or not.
//                      Blue: how much light reaches it (occlusion).
//
// The space is monochrome, so the colours go.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import sharp from "sharp";

const source = process.argv[2];
if (!source) throw new Error("Give the folder that holds SciFiHelmet.gltf");
const OUT = "src/components/space/assets";
const picture = (name) => sharp(join(source, `SciFiHelmet_${name}.png`));

/* --- The shape ----------------------------------------------------------- */

const gltf = JSON.parse(readFileSync(join(source, "SciFiHelmet.gltf"), "utf8"));
const raw = readFileSync(join(source, gltf.buffers[0].uri));
const read = (accessor) => {
  const { bufferView, count, componentType, type } = gltf.accessors[accessor];
  const { byteOffset } = gltf.bufferViews[bufferView];
  const size = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[type];
  const Kind = componentType === 5125 ? Uint32Array : Float32Array;
  return new Kind(raw.buffer, raw.byteOffset + byteOffset, count * size);
};
const { attributes, indices } = gltf.meshes[0].primitives[0];
const position = read(attributes.POSITION);
const normal = read(attributes.NORMAL);
const uv = read(attributes.TEXCOORD_0);
const corners = read(indices);

/** Whole numbers a value is stored in. */
const PLACE = 2 ** 13 - 1;
const FACE = 2 ** 9 - 1;
const { min, max } = gltf.accessors[attributes.POSITION];
const reach = Math.max(...max.map((value, i) => value - min[i]));

/** A direction as two numbers: the sphere folded out into a square. */
const octahedral = (x, y, z) => {
  const sum = Math.abs(x) + Math.abs(y) + Math.abs(z);
  let [u, v] = [x / sum, y / sum];
  if (z < 0)
    [u, v] = [
      (1 - Math.abs(v)) * (u < 0 ? -1 : 1),
      (1 - Math.abs(u)) * (v < 0 ? -1 : 1),
    ];
  return [u, v].map((value) => Math.round((value * 0.5 + 0.5) * FACE));
};

const known = new Map();
const vertices = [];
const triangles = [];
for (const corner of corners) {
  const [x, y, z] = position.subarray(corner * 3, corner * 3 + 3);
  const [u, v] = uv.subarray(corner * 2, corner * 2 + 2);
  const vertex = [
    ...[x, y, z].map((value, i) =>
      Math.round(((value - min[i]) / reach) * PLACE),
    ),
    Math.round(u * PLACE),
    Math.round(v * PLACE),
    ...octahedral(...normal.subarray(corner * 3, corner * 3 + 3)),
  ];
  const key = vertex.join();
  let id = known.get(key);
  if (id === undefined) {
    id = vertices.length;
    known.set(key, id);
    vertices.push(vertex);
  }
  triangles.push(id);
}

/**
 * The triangles in an order where each one mostly uses corners the graphics
 * card has just worked out (Tom Forsyth's linear-speed method). Neighbours
 * also end up next to each other in the file, which packs better.
 */
function reorder(list, count) {
  const CACHE = 32;
  const uses = Array.from({ length: count }, () => []);
  for (let i = 0; i < list.length; i++) uses[list[i]].push((i / 3) | 0);
  const left = uses.map((faces) => faces.length);
  const place = new Int32Array(count).fill(-1);
  const score = (v) => {
    if (!left[v]) return -1;
    const at = place[v];
    const recent =
      at < 0 ? 0 : at < 3 ? 0.75 : (1 - (at - 3) / (CACHE - 3)) ** 1.5;
    return recent + 2 / Math.sqrt(left[v]);
  };
  const scores = Array.from({ length: count }, (_, v) => score(v));
  const faces = list.length / 3;
  const done = new Uint8Array(faces);
  const worth = (f) =>
    scores[list[f * 3]] + scores[list[f * 3 + 1]] + scores[list[f * 3 + 2]];
  let cache = [];
  const out = [];
  let from = 0;
  for (let n = 0; n < faces; n++) {
    let best = -1;
    let most = -1;
    for (const v of cache)
      for (const f of uses[v])
        if (!done[f] && worth(f) > most) [best, most] = [f, worth(f)];
    if (best < 0) {
      while (done[from]) from++;
      best = from;
    }
    done[best] = 1;
    const face = [list[best * 3], list[best * 3 + 1], list[best * 3 + 2]];
    out.push(...face);
    for (const v of face) left[v]--;
    const before = cache;
    cache = [...new Set([...face, ...cache])].slice(0, CACHE);
    for (const v of before) place[v] = -1;
    cache.forEach((v, i) => (place[v] = i));
    for (const v of new Set([...before, ...cache])) scores[v] = score(v);
  }
  return out;
}

const ordered = reorder(triangles, vertices.length);
// Vertices in the order the triangles first ask for them.
const place = new Int32Array(vertices.length).fill(-1);
const lined = [];
const index = ordered.map((id) => {
  if (place[id] < 0) {
    place[id] = lined.length;
    lined.push(vertices[id]);
  }
  return place[id];
});
if (lined.length > 65535) throw new Error("Too many vertices for 16 bits");

/* The file: how much there is, where it stands, then one stream of low
   bytes and one of high bytes for every number of a vertex and for the
   triangles. A number is its step from the vertex before, folded so small
   steps either way are small numbers. */
const fold = (step) => (step < 0 ? -step * 2 - 1 : step * 2);
const streams = [0, 1, 2, 3, 4, 5, 6].map((k) =>
  lined.map((vertex, i) => fold(vertex[k] - (i ? lined[i - 1][k] : 0))),
);
let next = 0;
streams.push(
  index.map((id) => {
    const back = next - id;
    if (!back) next++;
    return back;
  }),
);
const head = Buffer.alloc(8 + 16);
head.writeUInt32LE(lined.length, 0);
head.writeUInt32LE(index.length, 4);
[...min, reach].forEach((value, i) => head.writeFloatLE(value, 8 + i * 4));
const shape = Buffer.concat([
  head,
  ...streams.flatMap((values) => [
    Buffer.from(values.map((value) => value & 255)),
    Buffer.from(values.map((value) => value >> 8)),
  ]),
]);
const packed = gzipSync(shape, { level: 9 });
writeFileSync(join(OUT, "head.bin"), packed);
console.log(
  `shape: ${lined.length} vertices, ${index.length / 3} triangles,`,
  `${shape.length >> 10} KB, packed ${packed.length >> 10} KB`,
);

/* --- The maps ------------------------------------------------------------ */

const { width, height } = await picture("Normal").metadata();

/** Which pixels the model shows: its triangles, drawn flat, and a margin. */
async function shown() {
  const mask = Buffer.alloc(width * height);
  for (let i = 0; i < corners.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => [
      uv[corners[i + k] * 2] * width,
      uv[corners[i + k] * 2 + 1] * height,
    ]);
    const side = (p, q, x, y) =>
      (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
    const turned = side(a, b, ...c) < 0 ? -1 : 1;
    const low = (k) => Math.floor(Math.min(a[k], b[k], c[k])) - 1;
    const high = (k) => Math.ceil(Math.max(a[k], b[k], c[k])) + 1;
    for (let y = low(1); y <= high(1); y++)
      for (let x = low(0); x <= high(0); x++)
        if (
          side(a, b, x, y) * turned >= -2 &&
          side(b, c, x, y) * turned >= -2 &&
          side(c, a, x, y) * turned >= -2
        )
          mask[y * width + x] = 255;
  }
  return sharp(mask, { raw: { width, height, channels: 1 } })
    .dilate(7)
    .toColourspace("b-w")
    .raw()
    .toBuffer();
}

const channel = (name, which) =>
  picture(name).removeAlpha().extractChannel(which).raw().toBuffer();
const [mask, bend, tilt, rough, light, metal, open] = await Promise.all([
  shown(),
  channel("Normal", 0),
  channel("Normal", 1),
  channel("MetallicRoughness", 1),
  picture("BaseColor").removeAlpha().greyscale().raw().toBuffer(),
  channel("MetallicRoughness", 2),
  channel("AmbientOcclusion", 0),
]);

/** What nobody sees is one flat colour: it costs nothing to send. */
const together = (channels, empty) => {
  const step = channels.map((data) => data.length / (width * height));
  const all = Buffer.alloc(width * height * 3);
  for (let i = 0; i < width * height; i++)
    for (let k = 0; k < 3; k++)
      all[i * 3 + k] = mask[i] ? channels[k][i * step[k]] : empty[k];
  return all;
};
const maps = {
  shape: together([bend, tilt, rough], [128, 128, 150]),
  skin: together([light, metal, open], [60, 60, 200]),
};
await Promise.all(
  [
    ["shape", "", 1536, 56],
    ["skin", "", 1536, 44],
    ["shape", "-small", 896, 54],
    ["skin", "-small", 896, 42],
  ].map(async ([name, suffix, size, quality]) => {
    const { size: bytes } = await sharp(maps[name], {
      raw: { width, height, channels: 3 },
    })
      .resize(size, size)
      .avif({ quality, chromaSubsampling: "4:4:4", effort: 5 })
      .toFile(join(OUT, `head-${name}${suffix}.avif`));
    console.log(`head-${name}${suffix}: ${bytes >> 10} KB`);
  }),
);
