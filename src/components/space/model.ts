/*
  Reads the packed 3D head (scripts/space/build-model.mjs) and hands it to
  the graphics card. The file is gzipped; every browser with WebGL2 and
  modules can unpack that by itself.
*/

export type Model = {
  vao: WebGLVertexArrayObject;
  /** How many corners its triangles have together. */
  count: number;
  /** Its lowest corner, and the size of one stored step, in its own units. */
  low: readonly [number, number, number];
  step: number;
};

const unzip = async (packed: ArrayBuffer) =>
  new Response(
    new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();

/** Whole numbers a place and a direction are stored in (build-model.mjs). */
const PLACE = 2 ** 13 - 1;
/** A vertex as the graphics card gets it: place (3), a gap, uv (2) and
 *  direction (2). With the gap every part starts on a whole 4 bytes. */
const PARTS = 8;
const IN_FILE = [0, 1, 2, 4, 5, 6, 7];

export type Shape = Awaited<ReturnType<typeof unpack>>;

export async function unpack(packed: ArrayBuffer) {
  const file = await unzip(packed);
  const head = new DataView(file);
  const vertices = head.getUint32(0, true);
  const corners = head.getUint32(4, true);
  const [x, y, z, reach] = [0, 1, 2, 3].map((i) =>
    head.getFloat32(8 + i * 4, true),
  );
  let at = 24;
  /** A stream is all its low bytes, then all its high ones. */
  const stream = (length: number) => {
    const low = new Uint8Array(file, at, length);
    const high = new Uint8Array(file, at + length, length);
    at += length * 2;
    return (i: number) => low[i] | (high[i] << 8);
  };

  const data = new Uint16Array(vertices * PARTS);
  for (const part of IN_FILE) {
    const next = stream(vertices);
    let value = 0;
    for (let i = 0; i < vertices; i++) {
      const step = next(i);
      // Steps were folded so that small ones, either way, are small numbers.
      value += step & 1 ? -((step + 1) >> 1) : step >> 1;
      data[i * PARTS + part] = value;
    }
  }
  const index = new Uint16Array(corners);
  const next = stream(corners);
  let fresh = 0;
  for (let i = 0; i < corners; i++) {
    const back = next(i);
    index[i] = fresh - back;
    if (!back) fresh++;
  }
  return { data, index, low: [x, y, z] as const, step: reach / PLACE };
}

export function upload(gl: WebGL2RenderingContext, shape: Shape): Model {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, shape.data, gl.STATIC_DRAW);
  for (const [at, count, from] of [
    [0, 4, 0],
    [1, 2, 4],
    [2, 2, 6],
  ]) {
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(
      at,
      count,
      gl.UNSIGNED_SHORT,
      false,
      PARTS * 2,
      from * 2,
    );
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, shape.index, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, count: shape.index.length, low: shape.low, step: shape.step };
}
