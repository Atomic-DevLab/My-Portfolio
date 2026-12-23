import {
  length,
  multiply,
  place,
  rotate,
  scale,
  sub,
  type Mat4,
  type Quat,
  type V3,
} from "./math";
import { upload, type Model, type Shape } from "./model";
import { FRAG } from "./shaders";

/*
  The figure on the home page: a 3D head (model.ts) in a photo studio.

  The studio is black, with a few soft boxes around it: long, narrow lamps.
  Metal shows mostly what it reflects, so the light is worked out the other
  way round: each pixel follows its mirror ray out to every box and asks how
  much of the box it meets. A rough surface scatters its ray, which here
  softens the box's edges by the same amount. That is far cheaper than a
  real reflection, needs no environment picture, and the boxes can move.

  The head is the only solid thing in the space. Everything else is a flat
  sheet, drawn from far to near, but a head covers parts of itself, so it
  needs a depth buffer, and its edges need smoothing. It gets both in a
  small picture of its own (`paint`), no bigger than it is on the screen,
  which then takes its place among the sheets (`stamp`).
*/

type SoftBox = {
  /** Where it hangs around the head, in the head's own units; it faces it. */
  at: V3;
  size: readonly [number, number];
  /** Red, green and blue, far above 1: it is a lamp. */
  light: V3;
  /** How far it follows the pointer (0: it is fixed). */
  sway?: number;
};

const white = (power: number): V3 => [power, power * 0.985, power * 0.955];

const STUDIO: readonly SoftBox[] = [
  // Two tall ones behind draw the edges, so it stands out from the dark.
  { at: [-7, 4, -4.5], size: [1.4, 9], light: white(30) },
  { at: [7, 3.5, -5], size: [1.2, 10], light: white(44) },
  // A strip over the crown, from front to back.
  { at: [0.3, 9, -1], size: [0.9, 8], light: white(20) },
  // Two narrow ones in front model the face; they move with the pointer.
  { at: [-6.5, 3, 5.5], size: [1.1, 6], light: white(20), sway: 1 },
  { at: [4, 6.5, 6], size: [0.5, 4], light: white(9), sway: 1 },
  // The red one stands low, where only the hollows see it.
  { at: [9, -1.5, 2], size: [0.4, 7], light: [20, 0.75, 0.5] },
];

/** The head's size in its own units, half of it each way from the middle. */
const HALF: V3 = [1.16, 1.459, 1.26];
export const TALL = HALF[1] * 2;
/** The slot down the middle of the mask, where its own light is. */
const SIGNAL: V3 = [0, 0.02, 1.06];

/* --- Shaders ------------------------------------------------------------- */

const number = (value: number) => value.toFixed(5);
const vector = (values: readonly number[]) =>
  `vec${values.length}(${values.map(number).join(", ")})`;
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: V3) => scale(a, 1 / length(a));

/** Each box as one call, with all that never changes worked out already. */
const LAMPS = STUDIO.map(({ at, size, light, sway = 0 }) => {
  const far = length(at);
  const to = unit(at);
  const across = unit(cross(Math.abs(to[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], to));
  const up = cross(to, across);
  const flood = (size[0] * size[1]) / (far * far) / Math.PI;
  return `lamp(${[
    sway ? `${vector(at)} + uSway * ${number(sway)}` : vector(at),
    vector(to),
    vector(across),
    vector(up),
    vector([size[0] / 2, size[1] / 2]),
    vector(light),
    number(flood),
  ].join(", ")});`;
}).join("\n  ");

export const headVertex = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aPlace;
layout(location = 1) in vec2 aUv;
layout(location = 2) in vec2 aFace;
uniform mat4 uClip;    // from the studio to its own small picture
uniform mat3 uPose;    // from the head to the studio
uniform vec4 uLow;     // its lowest corner, one stored step
out vec3 vOwn;
out vec3 vAt;
out vec3 vFace;
out vec2 vUv;
void main() {
  vOwn = uLow.xyz + aPlace.xyz * uLow.w;
  vAt = uPose * vOwn;
  vec2 f = aFace / 511. * 2. - 1.;
  vec3 n = vec3(f, 1. - abs(f.x) - abs(f.y));
  if (n.z < 0.) n.xy = (1. - abs(n.yx)) * vec2(n.x < 0. ? -1. : 1., n.y < 0. ? -1. : 1.);
  vFace = uPose * n;
  vUv = aUv / 8191.;
  gl_Position = uClip * vec4(vAt, 1.);
}`;

export const headFragment = `#version 300 es
precision highp float;
in vec3 vOwn;
in vec3 vAt;
in vec3 vFace;
in vec2 vUv;
uniform sampler2D uShape;
uniform sampler2D uSkin;
uniform vec3 uEye;     // the camera, in the studio
uniform vec3 uSway;    // how far the front lamps have moved
uniform vec3 uSignal;  // the slot's light, in the studio
uniform vec4 uBirth;   // scan, light, signal (0 to 1), one contour line's height
out vec4 color;

vec3 p, n, r, shine, glow;
float spread;

void lamp(vec3 at, vec3 to, vec3 across, vec3 up, vec2 size, vec3 light, float flood) {
  float down = dot(r, to);
  vec3 from = at - p;
  if (down > .02) {
    float t = dot(from, to) / down;
    vec3 hit = r * t - from;
    vec2 q = vec2(dot(hit, across), dot(hit, up));
    float soft = t * spread + .02;
    vec2 a = (q + size) / soft, b = (q - size) / soft;
    vec2 met = (a / sqrt(1. + a * a) - b / sqrt(1. + b * b)) * .5;
    shine += light * met.x * met.y;
  }
  glow += light * flood * max(0., dot(n, to));
}

/** Film's soft shoulder: bright metal rolls off instead of clipping. */
vec3 film(vec3 x) {
  return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.);
}

void main() {
  // It is scanned in from the collar up: first contour lines, cut from the
  // real shape, then the head itself under a bright edge.
  float high = vOwn.y / ${number(TALL)} + .5;
  float lead = uBirth.x * 1.42 - high;
  if (lead < 0.) {
    float at = vOwn.y * uBirth.w;
    float slice = abs(fract(at) - .5) * 2.;
    float wide = max(fwidth(at) * 1.6, .12);
    float a = smoothstep(1. - wide, 1., slice) * smoothstep(-.42, -.04, lead)
            * min(1., uBirth.x * 7.) * .8;
    if (a < .02) discard;
    color = vec4(vec3(.82, .82, .81) * a, a);
    return;
  }

  p = vAt;
  vec3 face = normalize(vFace);
  vec3 shape = texture(uShape, vUv).xyz;
  vec3 skin = texture(uSkin, vUv).xyz;
  float metal = skin.y, open = skin.z;
  // The artist's matte paint, lacquered: black chrome.
  float rough = shape.z * mix(.4, .75, smoothstep(.2, .8, metal));

  // The normal map bends the surface along its own two directions, which
  // are read off how place and uv change from pixel to pixel.
  vec2 bend = shape.xy * 2. - 1.;
  vec3 px = dFdx(p), py = dFdy(p);
  vec2 ux = dFdx(vUv), uy = dFdy(vUv);
  vec3 a = cross(py, face), b = cross(face, px);
  vec3 across = a * ux.x + b * uy.x;
  vec3 down = a * ux.y + b * uy.y;
  float size = inversesqrt(max(max(dot(across, across), dot(down, down)), 1e-12));
  n = normalize((across * bend.x + down * bend.y) * size
    + face * sqrt(max(0., 1. - dot(bend, bend))));

  vec3 v = normalize(uEye - p);
  float seen = max(dot(n, v), .001);
  r = reflect(-v, n);

  // Where the surface turns a lot within one pixel it would glitter: there
  // it counts as rougher.
  vec3 nx = dFdx(n), ny = dFdy(n);
  float alpha = rough * rough;
  alpha = sqrt(min(1., alpha * alpha + min(.18, (dot(nx, nx) + dot(ny, ny)) * .35)));
  spread = alpha * 1.1;

  shine = vec3(.012);
  glow = vec3(.006);
  ${LAMPS}

  // How much a surface mirrors at this angle (Brian Karis's fit).
  vec3 base = vec3(skin.x * skin.x);
  vec3 own = mix(vec3(.1), base, metal);
  vec4 k = rough * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04);
  float g = min(k.x * k.x, exp2(-9.28 * seen)) * k.x + k.y;
  vec2 fit = vec2(-1.04, 1.04) * g + k.zw;
  // Hollows see less of the studio, and the collar stands in the dark, where
  // the page's name crosses it.
  float hollow = clamp(pow(seen + open, exp2(-16. * rough - 1.)) - 1. + open, 0., 1.);
  float under = clamp(1. + 1.2 * dot(r, face), 0., 1.);
  vec3 c = shine * (own * fit.x + fit.y) * hollow * under * under
         + glow * base * (1. - metal) * open * .1;
  c *= mix(.05, 1., smoothstep(0., .36, high));

  // The slot's own light, and what it throws on the walls around it.
  float slot = smoothstep(.08, .03, abs(vOwn.x)) * smoothstep(-.21, -.12, vOwn.y)
             * smoothstep(.3, .1, vOwn.y) * step(.5, vOwn.z) * (1. - smoothstep(.1, .55, open));
  vec3 s = uSignal - p;
  float near = 1. / (1. + dot(s, s) * 70.);
  c += vec3(1., .035, .022) * uBirth.z
     * (slot * 3.4 + near * near * max(0., dot(n, normalize(s)) + .25) * .9);

  c = pow(film(c * uBirth.y), vec3(1. / 2.2));
  // Fresh from the scan it is hot, and cools down.
  float hot = 1. - uBirth.x * uBirth.x;
  c += vec3(1., .97, .93) * (exp(-lead * 90.) * step(.001, hot) * .9 + exp(-lead * 9.) * hot * .22);
  color = vec4(c, 1.);
}`;

/** The finished picture, put in its place in the space. */
export const stampVertex = `#version 300 es
uniform vec4 uBox;    // where it goes, 0 to 1: left, bottom, right, top
uniform vec2 uUsed;   // how much of the buffer was drawn on (0 to 1)
out vec2 vUv;
void main() {
  vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vUv = k * uUsed;
  gl_Position = vec4(mix(uBox.xy, uBox.zw, k) * 2. - 1., 0., 1.);
}`;

export const stampFragment = `${FRAG}
in vec2 vUv;
uniform sampler2D uMap;
uniform vec2 uSoft;   // the blur's radius, across and up
uniform vec2 uLast;   // the middle of the last pixel drawn: past it is old paint
uniform vec2 uLook;   // level, opacity
const vec2 DISC[13] = vec2[13](
  vec2(0., 0.), vec2(.42, .16), vec2(-.35, .3), vec2(-.1, -.46), vec2(.36, -.32),
  vec2(.2, .84), vec2(-.86, .05), vec2(.88, -.1), vec2(-.38, -.82),
  vec2(.68, .6), vec2(-.6, .66), vec2(-.72, -.5), vec2(.56, -.76));
void main() {
  vec4 c = vec4(0.);
  if (uSoft.x > 0.) {
    for (int i = 0; i < 13; i++) c += texture(uMap, clamp(vUv + DISC[i] * uSoft, vec2(0.), uLast));
    c /= 13.;
  } else c = texture(uMap, min(vUv, uLast));
  float q = quiet();
  color = vec4(soften(c.rgb * uLook.x * mix(q, 1., .55), q), c.a) * uLook.y;
}`;

/* --- Painting it --------------------------------------------------------- */

type Program = {
  select: () => void;
  at: (name: string) => WebGLUniformLocation | null;
};

/** What one picture of the head shows. */
export type Sitting = {
  /** The camera, and the size in pixels of the picture it takes. */
  vp: Mat4;
  eye: V3;
  raster: { w: number; h: number };
  /** The head's middle in the world, the way its station faces, and the
   *  length of one of its own units there. */
  p: V3;
  q: Quat;
  unit: number;
  /** Which way it is turned, seen from its station. */
  pose: Quat;
  /** How far the front lamps have moved. */
  sway: V3;
  /** Scan, light and signal, each 0 to 1. */
  birth: readonly [number, number, number];
  /** How blurred it will be, in pixels: a blurred head needs fewer. */
  blur: number;
  /** The most pixels its picture may have, each way. When the camera flies
   *  right past it, it is large but never seen sharp. */
  most: number;
};

/** The painted head: where it goes, and which part of the buffer it is. */
export type Print = {
  box: readonly [number, number, number, number];
  used: readonly [number, number];
  soft: readonly [number, number];
  last: readonly [number, number];
};

type Target = {
  w: number;
  h: number;
  /** Four samples a pixel, with depth; and the plain picture made of it. */
  many: WebGLFramebuffer;
  one: WebGLFramebuffer;
  texture: WebGLTexture;
  parts: readonly WebGLRenderbuffer[];
};

const CORNERS = [-1, 1].flatMap((x) =>
  [-1, 1].flatMap((y) =>
    [-1, 1].map((z): V3 => [x * HALF[0], y * HALF[1], z * HALF[2]]),
  ),
);

export class Figure {
  private model: Model | null = null;
  private maps: WebGLTexture[] = [];
  private target: Target | null = null;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly small: boolean,
  ) {}

  get here() {
    return this.model !== null;
  }

  load(shape: Shape, maps: readonly ImageBitmap[]) {
    const { gl } = this;
    this.maps = maps.map((bitmap) => {
      const handle = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, handle);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA8,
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
      const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
      if (sharp)
        gl.texParameterf(
          gl.TEXTURE_2D,
          sharp.TEXTURE_MAX_ANISOTROPY_EXT,
          this.small ? 1 : 4,
        );
      bitmap.close();
      return handle;
    });
    this.model = upload(gl, shape);
  }

  /** A picture with room for this many pixels. It only ever grows. */
  private room(w: number, h: number): Target {
    const { gl, target } = this;
    if (target && target.w >= w && target.h >= h) return target;
    const size = [w, h].map((value, i) =>
      Math.max(i ? (target?.h ?? 0) : (target?.w ?? 0), (value + 63) & ~63),
    );
    if (target) {
      gl.deleteFramebuffer(target.many);
      gl.deleteFramebuffer(target.one);
      gl.deleteTexture(target.texture);
      for (const part of target.parts) gl.deleteRenderbuffer(part);
    }
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number);
    const many = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, many);
    const parts = (
      [
        [gl.RGBA8, gl.COLOR_ATTACHMENT0],
        [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT],
      ] as const
    ).map(([format, at]) => {
      const part = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, part);
      gl.renderbufferStorageMultisample(
        gl.RENDERBUFFER,
        samples,
        format,
        size[0],
        size[1],
      );
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, part);
      return part;
    });
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, size[0], size[1]);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const one = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, one);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0,
    );
    this.target = { w: size[0], h: size[1], many, one, texture, parts };
    return this.target;
  }

  /** Paints the head into its own picture; null when it is out of sight. */
  paint(program: Program, sitting: Sitting): Print | null {
    const { gl, model } = this;
    if (!model) return null;
    const { vp, raster, pose, unit, p, q } = sitting;
    const stand = place(p, q);
    for (let i = 0; i < 12; i++) stand[i] *= unit;
    const clip = multiply(vp, stand);

    // The part of the screen it covers, in whole pixels.
    const low = [Infinity, Infinity];
    const high = [-Infinity, -Infinity];
    for (const corner of CORNERS) {
      const c = rotate(pose, corner);
      const at = (row: number) =>
        clip[row] * c[0] +
        clip[row + 4] * c[1] +
        clip[row + 8] * c[2] +
        clip[row + 12];
      const w = at(3);
      if (w < 0.25) return null;
      [raster.w, raster.h].forEach((size, i) => {
        const value = ((at(i) / w + 1) / 2) * size;
        low[i] = Math.min(low[i], value);
        high[i] = Math.max(high[i], value);
      });
    }
    const margin = Math.ceil(sitting.blur) + 1;
    const from = low.map((value) => Math.max(0, Math.floor(value) - margin));
    const to = [raster.w, raster.h].map((size, i) =>
      Math.min(size, Math.ceil(high[i]) + margin),
    );
    const across = to[0] - from[0];
    const up = to[1] - from[1];
    if (across < 2 || up < 2) return null;

    // A blur two pixels wide hides everything smaller: fewer pixels, then.
    const fine = Math.min(
      1,
      2 / Math.max(sitting.blur, 0.01),
      sitting.most / Math.max(across, up),
    );
    const w = Math.max(2, Math.round(across * fine));
    const h = Math.max(2, Math.round(up * fine));
    const target = this.room(w, h);

    // That part of the camera's picture, spread over the whole of this one.
    const crop = new Float32Array(16);
    crop[0] = raster.w / across;
    crop[5] = raster.h / up;
    crop[10] = crop[15] = 1;
    crop[12] = (raster.w - from[0] - to[0]) / across;
    crop[13] = (raster.h - from[1] - to[1]) / up;

    // Cleared and (below) made into one picture as a whole: doing only the
    // part in use costs the driver 1.5 ms more (measured 2026-12-22).
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.many);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    // While it is only contour lines, they show on its far side too.
    const [scan] = sitting.birth;
    if (scan === 1) gl.enable(gl.CULL_FACE);

    program.select();
    gl.bindVertexArray(model.vao);
    this.maps.forEach((map, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, map);
    });
    gl.uniform1i(program.at("uShape"), 0);
    gl.uniform1i(program.at("uSkin"), 1);
    gl.uniformMatrix4fv(program.at("uClip"), false, multiply(crop, clip));
    gl.uniformMatrix3fv(program.at("uPose"), false, [
      ...rotate(pose, [1, 0, 0]),
      ...rotate(pose, [0, 1, 0]),
      ...rotate(pose, [0, 0, 1]),
    ]);
    gl.uniform4f(program.at("uLow"), ...model.low, model.step);
    const eye = rotate([-q[0], -q[1], -q[2], q[3]], sub(sitting.eye, p));
    gl.uniform3f(program.at("uEye"), ...scale(eye, 1 / unit));
    gl.uniform3f(program.at("uSway"), ...sitting.sway);
    gl.uniform3f(program.at("uSignal"), ...rotate(pose, SIGNAL));
    gl.uniform4f(program.at("uBirth"), ...sitting.birth, 15);
    gl.drawElements(gl.TRIANGLES, model.count, gl.UNSIGNED_SHORT, 0);

    gl.disable(gl.CULL_FACE);
    gl.disable(gl.DEPTH_TEST);
    gl.activeTexture(gl.TEXTURE0);
    // The four samples of each pixel become one: smooth edges.
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, target.many);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, target.one);
    gl.blitFramebuffer(
      0,
      0,
      target.w,
      target.h,
      0,
      0,
      target.w,
      target.h,
      gl.COLOR_BUFFER_BIT,
      gl.NEAREST,
    );
    // A phone's graphics chip then need not write the samples out; on a
    // desktop the same call costs 1 ms.
    if (this.small)
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [
        gl.COLOR_ATTACHMENT0,
        gl.DEPTH_ATTACHMENT,
      ]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const soft = sitting.blur > 0.75 ? sitting.blur * fine : 0;
    return {
      box: [
        from[0] / raster.w,
        from[1] / raster.h,
        to[0] / raster.w,
        to[1] / raster.h,
      ],
      used: [w / target.w, h / target.h],
      soft: [soft / target.w, soft / target.h],
      last: [(w - 0.5) / target.w, (h - 0.5) / target.h],
    };
  }

  /** Puts the painted head into the picture of the space. */
  stamp(program: Program, print: Print, level: number, opacity: number) {
    const { gl, target } = this;
    if (!target) return;
    program.select();
    gl.bindTexture(gl.TEXTURE_2D, target.texture);
    gl.uniform4f(program.at("uBox"), ...print.box);
    gl.uniform2f(program.at("uUsed"), ...print.used);
    gl.uniform2f(program.at("uSoft"), ...print.soft);
    gl.uniform2f(program.at("uLast"), ...print.last);
    gl.uniform2f(program.at("uLook"), level, opacity);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
