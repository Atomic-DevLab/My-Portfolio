// Traces the PROJECT TALOS shattered mark into straight-edged polygons.
// Usage: node scripts/three/trace-talos-mark.mjs [debug.png]
// sharp comes with Next.js, so nothing extra is installed.
// Regenerates src/components/three/station-point/talos-shards.ts (D35).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const OUT_TS = path.join(
  ROOT,
  "src/components/three/station-point/talos-shards.ts",
);
const DEBUG_PNG = process.argv[2];
const REGION = { left: 2020, top: 320, width: 915, height: 760 };
const THRESHOLD = 128;
const MIN_AREA = 24; // px², in the original's resolution
const EPSILON = 1.6; // Douglas-Peucker tolerance, px

(async () => {
  const { data, info } = await sharp(
    path.join(ROOT, "MoodBoard/Redbubble Cover-01.png"),
  )
    .extract(REGION)
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const W = info.width,
    H = info.height;
  const on = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++)
    on[i] = data[i * info.channels] > THRESHOLD ? 1 : 0;

  // Connected components, 8-connected.
  const label = new Int32Array(W * H).fill(-1);
  const comps = [];
  const stack = [];
  for (let s = 0; s < W * H; s++) {
    if (!on[s] || label[s] >= 0) continue;
    const id = comps.length;
    let area = 0,
      minI = s;
    label[s] = id;
    stack.push(s);
    while (stack.length) {
      const p = stack.pop();
      area++;
      if (p < minI) minI = p;
      const x = p % W,
        y = (p / W) | 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = x + dx,
            ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const q = ny * W + nx;
          if (on[q] && label[q] < 0) {
            label[q] = id;
            stack.push(q);
          }
        }
    }
    comps.push({ id, area, start: minI });
  }

  // Moore-neighbour boundary tracing (clockwise), Jacob's stop.
  const DIRS = [
    [-1, 0],
    [-1, -1],
    [0, -1],
    [1, -1],
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
  ];
  function trace(c) {
    const inside = (x, y) =>
      x >= 0 && y >= 0 && x < W && y < H && label[y * W + x] === c.id;
    const sx = c.start % W,
      sy = (c.start / W) | 0;
    let px = sx,
      py = sy,
      back = 0; // came from the west
    const pts = [[sx, sy]];
    const startBack = back;
    for (let guard = 0; guard < 200000; guard++) {
      let moved = false;
      for (let k = 1; k <= 8; k++) {
        const d = (back + k) % 8;
        const qx = px + DIRS[d][0],
          qy = py + DIRS[d][1];
        if (inside(qx, qy)) {
          const bd = (d + 7) % 8;
          const bx = px + DIRS[bd][0],
            by = py + DIRS[bd][1];
          px = qx;
          py = qy;
          const rx = bx - px,
            ry = by - py;
          back = DIRS.findIndex(([ax, ay]) => ax === rx && ay === ry);
          moved = true;
          break;
        }
      }
      if (!moved) break;
      if (px === sx && py === sy && back === startBack) break;
      if (px === sx && py === sy && pts.length > 2) break;
      pts.push([px, py]);
    }
    return pts;
  }

  // Douglas-Peucker on a closed loop: split at the farthest pair.
  function dp(points, eps) {
    if (points.length < 3) return points;
    const a = points[0],
      b = points[points.length - 1];
    let maxD = -1,
      idx = 0;
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      L = Math.hypot(dx, dy) || 1;
    for (let i = 1; i < points.length - 1; i++) {
      const d =
        Math.abs((points[i][0] - a[0]) * dy - (points[i][1] - a[1]) * dx) / L;
      if (d > maxD) {
        maxD = d;
        idx = i;
      }
    }
    if (maxD <= eps) return [a, b];
    const left = dp(points.slice(0, idx + 1), eps),
      right = dp(points.slice(idx), eps);
    return left.slice(0, -1).concat(right);
  }
  function simplifyLoop(pts, eps) {
    let far = 0,
      fd = -1;
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]);
      if (d > fd) {
        fd = d;
        far = i;
      }
    }
    const a = dp(pts.slice(0, far + 1), eps),
      b = dp(pts.slice(far).concat([pts[0]]), eps);
    return a.slice(0, -1).concat(b.slice(0, -1));
  }
  const areaOf = (p) => {
    let s = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      s += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]);
    return s / 2;
  };

  // Pixel centres sit half a pixel inside the true edge: push each vertex
  // out by 0.5 px along the averaged normal so shapes keep their weight.
  function inflate(poly, amount) {
    const n = poly.length,
      sign = areaOf(poly) > 0 ? 1 : -1;
    return poly.map((p, i) => {
      const a = poly[(i + n - 1) % n],
        b = poly[(i + 1) % n];
      const e1 = [p[0] - a[0], p[1] - a[1]],
        e2 = [b[0] - p[0], b[1] - p[1]];
      const l1 = Math.hypot(...e1) || 1,
        l2 = Math.hypot(...e2) || 1;
      const n1 = [e1[1] / l1, -e1[0] / l1],
        n2 = [e2[1] / l2, -e2[0] / l2];
      let nx = n1[0] + n2[0],
        ny = n1[1] + n2[1];
      const nl = Math.hypot(nx, ny) || 1;
      return [
        p[0] - (nx / nl) * amount * sign,
        p[1] - (ny / nl) * amount * sign,
      ];
    });
  }

  const polys = [];
  for (const c of comps) {
    if (c.area < MIN_AREA) continue;
    const loop = trace(c);
    if (loop.length < 3) continue;
    let poly = simplifyLoop(loop, c.area < 400 ? 0.9 : EPSILON);
    if (poly.length < 3) continue;
    poly = inflate(poly, 0.5);
    polys.push({ poly, area: c.area });
  }
  polys.sort((a, b) => b.area - a.area);

  // Normalise: the mark's box centred, width 2 units, y up.
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const { poly } of polys)
    for (const [x, y] of poly) {
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
  const cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2,
    s = 2 / (x1 - x0);
  const r = (v) => Math.round(v * 10000) / 10000;
  const shards = polys.map(({ poly }) =>
    poly.map(([x, y]) => [r((x - cx) * s), r(-(y - cy) * s)]),
  );
  const totalVerts = shards.reduce((n, p) => n + p.length, 0);

  const ts = `/*
  The PROJECT TALOS shattered mark (the owner's own design,
  MoodBoard/Redbubble Cover-01.png), traced into straight-edged polygons
  by scripts/three/trace-talos-mark.mjs: ${shards.length} shards, ${totalVerts} vertices. Centred,
  ${r(2)} units wide, y up, largest shard first. Generated: do not edit.
*/
export const TALOS_SHARDS: readonly (readonly (readonly [number, number])[])[] = ${JSON.stringify(shards)};

/** The mark's height in the same units (its width is 2). */
export const TALOS_HEIGHT = ${r((y1 - y0) * s)};
`;
  fs.mkdirSync(path.dirname(OUT_TS), { recursive: true });
  fs.writeFileSync(OUT_TS, ts);

  // Debug render (optional): the traced shards beside the original.
  if (!DEBUG_PNG)
    return console.log(`shards ${shards.length}, vertices ${totalVerts}`);
  const svgW = W,
    svgH = H;
  const paths = polys
    .map(
      ({ poly }) =>
        `<path d="M${poly.map((p) => p.join(" ")).join("L")}Z" fill="#ecebe7" stroke="#e5322d" stroke-width="1"/>`,
    )
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}"><rect width="100%" height="100%" fill="#050505"/>${paths}</svg>`;
  const traced = await sharp(Buffer.from(svg)).png().toBuffer();
  const orig = await sharp(path.join(ROOT, "MoodBoard/Redbubble Cover-01.png"))
    .extract(REGION)
    .png()
    .toBuffer();
  const both = await sharp({
    create: {
      width: svgW * 2 + 10,
      height: svgH,
      channels: 3,
      background: "#222",
    },
  })
    .composite([
      { input: orig, left: 0, top: 0 },
      { input: traced, left: svgW + 10, top: 0 },
    ])
    .png()
    .toBuffer();
  await sharp(both).resize(1200).png().toFile(DEBUG_PNG);
  console.log(
    `shards ${shards.length}, vertices ${totalVerts}, height ${r((y1 - y0) * s)}`,
  );
  console.log("areas", polys.map((p) => p.area).join(","));
})();
