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
import {
  FLOATS,
  forge,
  MATERIAL,
  movesOf,
  PARTS,
  type Forged,
  type ForgedId,
} from "./forge";
import { upload, type Model, type Shape } from "./model";
import { FRAG } from "./shaders";

/** Whether this build is for a film (film.ts). */
const FILM = process.env.FILM === "1";

/*
  The one solid thing on each page, in a photo studio: the home page's 3D
  head (model.ts), and the chrome objects of the other pages (forge.ts).

  The studio is black, with a few soft boxes around it: long, narrow lamps.
  Metal shows mostly what it reflects, so the light is worked out the other
  way round: each pixel follows its mirror ray out to every box and asks how
  much of the box it meets. A rough surface scatters its ray, which here
  softens the box's edges by the same amount. That is far cheaper than a
  real reflection, needs no environment picture, and the boxes can move.

  Everything else in the space is a flat sheet, drawn from far to near, but
  a solid thing covers parts of itself, so it needs a depth buffer, and its
  edges need smoothing. It gets both in a small picture of its own
  (`paint`), no bigger than it is on the screen, which then takes its place
  among the sheets (`stamp`).
*/

const { CHROME, DARK, GLASS, PAINT, LAMP, RED } = MATERIAL;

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

/**
 * The objects' studio. They are cut from flat plates, and a flat plate shows
 * one lamp all over or none of it, so there are more of them, and wider.
 */
const PLATES: readonly SoftBox[] = [
  { at: [-7, 4, -4.5], size: [1.6, 9], light: white(22) },
  { at: [7, 3.5, -5], size: [1.2, 10], light: white(20) },
  { at: [0.3, 9, -1], size: [4, 3], light: white(3.2) },
  { at: [-5.2, 1.6, 6.5], size: [1.3, 8], light: white(6), sway: 1 },
  { at: [-1.4, 3.4, 8], size: [0.5, 6], light: white(4), sway: 1 },
  { at: [5.5, 4.5, 6], size: [0.9, 6], light: white(6), sway: 1 },
  { at: [0, -7, 5], size: [9, 1], light: white(3) },
  { at: [8.5, -2.5, 0.8], size: [0.3, 3.2], light: [13, 0.4, 0.25] },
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
const lampsOf = (studio: readonly SoftBox[]) =>
  studio
    .map(({ at, size, light, sway = 0 }) => {
      const far = length(at);
      const to = unit(at);
      const across = unit(
        cross(Math.abs(to[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], to),
      );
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
    })
    .join("\n  ");

/** Its light on one point: `shine` is what the surface mirrors of the lamps,
 *  `glow` what falls on it. Needs p (the point), n, r (its mirror ray) and
 *  spread (how rough it is). */
const LIGHT = /* glsl */ `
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

/** How much a surface mirrors at this angle (Brian Karis's fit). */
vec2 mirror(float rough, float seen) {
  vec4 k = rough * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04);
  float g = min(k.x * k.x, exp2(-9.28 * seen)) * k.x + k.y;
  return vec2(-1.04, 1.04) * g + k.zw;
}

/** Where the surface turns a lot within one pixel it would glitter: there it
 *  counts as rougher. */
float calm(float rough) {
  vec3 nx = dFdx(n), ny = dFdy(n);
  float alpha = rough * rough;
  return sqrt(min(1., alpha * alpha + min(.18, (dot(nx, nx) + dot(ny, ny)) * .35)));
}
`;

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

${LIGHT}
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

  spread = calm(rough) * 1.1;

  shine = vec3(.012);
  glow = vec3(.006);
  ${lampsOf(STUDIO)}

  vec3 base = vec3(skin.x * skin.x);
  vec3 own = mix(vec3(.1), base, metal);
  vec2 fit = mirror(rough, seen);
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

/* The chrome objects (forge.ts). Every part has a place and a turn of its
   own; what a corner is made of comes with it. */
export const metalVertex = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPlace;
layout(location = 1) in vec3 aFace;
layout(location = 2) in vec2 aKind;    // its part, its material
uniform mat4 uClip;    // from the studio to its own small picture
uniform mat3 uPose;    // from the object to the studio
uniform vec4 uAt[${PARTS}];     // each part's place, and its size
uniform vec4 uTurn[${PARTS}];
out vec3 vOwn;
out vec3 vAt;
out vec3 vFace;
flat out float vKind;
vec3 turned(vec4 q, vec3 v) {
  return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}
void main() {
  int part = int(aKind.x + .5);
  vec4 q = uTurn[part];
  vOwn = turned(q, aPlace * uAt[part].w) + uAt[part].xyz;
  vAt = uPose * vOwn;
  vFace = uPose * turned(q, aFace);
  vKind = aKind.y;
  gl_Position = uClip * vec4(vAt, 1.);
}`;

export const metalFragment = `#version 300 es
precision highp float;
in vec3 vOwn;
in vec3 vAt;
in vec3 vFace;
flat in float vKind;
uniform vec3 uEye;
uniform vec3 uSway;
uniform vec4 uBirth;   // heat, light, signal (0 to 1), time
out vec4 color;
${LIGHT}
void main() {
  int kind = int(vKind + .001);
  float own = fract(vKind) * 64.;
  float time = uBirth.w;

  // Lamps. Each one brightens and dims in its own time, slowly.
  if (kind >= ${LAMP}) {
    vec3 c;
    if (kind == ${RED}) c = vec3(1., .09, .06) * uBirth.z * 1.15;
    else if (kind == ${LAMP}) {
      float busy = sin(time * (.5 + fract(own * .37) * .9) + own * 2.4);
      c = vec3(.95, .945, .92) * mix(.13, 1., smoothstep(-.1, .5, busy)) * uBirth.z;
    } else {
      // A thread: a request runs down it now and then.
      float run = fract(vOwn.y * .55 + time * (.16 + own * .013) + own * .37);
      float lit = exp(-run * 9.);
      bool red = own > 3.5 && own < 4.5;
      c = (red ? vec3(1., .1, .07) : vec3(.6, .61, .63)) * (red ? .6 : .2 + lit * .9) * uBirth.z;
      if (red) c += vec3(.4, .03, .02) * lit * uBirth.z;
    }
    color = vec4(c, 1.);
    return;
  }

  p = vAt;
  vec3 face = normalize(vFace);
  // Polished metal is never quite flat: a slow, faint wave in its surface.
  vec3 w = vOwn * 1.9;
  n = normalize(face + .1 * vec3(
    sin(w.y * 1.7 + w.z * 1.1 + 1.) + .5 * sin(w.x * 3.1 + w.y * 2.3),
    sin(w.x * 1.9 - w.z * 1.3 + 2.) + .5 * sin(w.y * 2.9 - w.x * 1.7),
    sin(w.x * 1.3 + w.y * 1.6)));
  vec3 v = normalize(uEye - p);
  float seen = max(dot(n, v), .001);
  r = reflect(-v, n);

  float rough = kind == ${CHROME} ? .3 : kind == ${DARK} ? .5 : kind == ${GLASS} ? .3 : .55;
  spread = calm(rough) * 1.1;
  // The room itself: a little light from above.
  shine = vec3(.05, .052, .056) * smoothstep(-.5, 1., r.y) + .006;
  glow = vec3(.006);
  ${lampsOf(PLATES)}

  vec2 fit = mirror(rough, seen);
  vec3 base = kind == ${CHROME} ? vec3(.8, .81, .83) : kind == ${DARK} ? vec3(.05)
            : kind == ${GLASS} ? vec3(.05) : vec3(.62, .035, .025);
  vec3 c = shine * (base * fit.x + fit.y);
  if (kind == ${PAINT}) c += glow * vec3(.75, .03, .02) * .5 + vec3(.17, .008, .005);

  c = pow(film(c * uBirth.y), vec3(1. / 2.2));
  // Fresh from the forge its edges are hot, and cool down.
  c += vec3(1., .97, .93) * uBirth.x * (pow(1. - seen, 2.) * .8 + .05);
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
  color = vec4(soften(c.rgb * uLook.x * q, q), c.a) * uLook.y;
}`;

/* --- Painting it --------------------------------------------------------- */

type Program = {
  select: () => void;
  at: (name: string) => WebGLUniformLocation | null;
};

/** What can sit for a picture. */
export type FigureId = "head" | ForgedId;

type Seat = 0 | 1 | 2;

/** What one picture of a figure shows. */
export type Sitting = {
  show: FigureId;
  /** Which canvas it is painted on: during a flight there are two figures,
   *  the one that goes and the one that forms. A film's extras (extras.ts)
   *  share the third. */
  seat: Seat;
  /** The camera, and the size in pixels of the picture it takes. */
  vp: Mat4;
  eye: V3;
  raster: { w: number; h: number };
  /** The figure's middle in the world, the way its station faces, and the
   *  length of one of its own units there. */
  p: V3;
  q: Quat;
  unit: number;
  /** Which way it is turned, seen from its station. */
  pose: Quat;
  /** How far the front lamps have moved. */
  sway: V3;
  /** The head: scan, light and signal, each 0 to 1. An object: its heat
   *  instead of the scan. */
  birth: readonly [number, number, number];
  /** An object's parts: seconds since it started to form, how far it has
   *  come apart again (0 to 1), and the time. */
  age?: number;
  open?: number;
  time?: number;
  /** The time of day, in milliseconds; a still tells none. */
  now?: number;
  /** How blurred it will be, in pixels: a blurred head needs fewer. */
  blur: number;
  /** The most pixels its picture may have, each way. When the camera flies
   *  right past it, it is large but never seen sharp. */
  most: number;
};

/** A painted figure: where it goes, and which part of the buffer it is. */
export type Print = {
  seat: Seat;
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

const corners = (half: V3) =>
  [-1, 1].flatMap((x) =>
    [-1, 1].flatMap((y) =>
      [-1, 1].map((z): V3 => [x * half[0], y * half[1], z * half[2]]),
    ),
  );

/** An object on the graphics card. */
type Cast = {
  shape: Forged;
  vao: WebGLVertexArrayObject;
  count: number;
};

export class Figure {
  private model: Model | null = null;
  private maps: WebGLTexture[] = [];
  private readonly casts = new Map<ForgedId, Cast>();
  private readonly targets: (Target | null)[] = [null, null, null];

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly small: boolean,
  ) {}

  /** The head arrives over the network; the objects are always at hand. */
  has(id: FigureId) {
    return id !== "head" || this.model !== null;
  }

  /** The way an object stands, seen from the front. */
  poseOf(id: ForgedId) {
    return this.cast(id).shape.pose;
  }

  /** An object, forged the first time it is asked for. */
  cast(id: ForgedId): Cast {
    const { gl } = this;
    const known = this.casts.get(id);
    if (known) return known;
    const shape = forge(id);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, shape.data, gl.STATIC_DRAW);
    for (const [at, count, from] of [
      [0, 3, 0],
      [1, 3, 3],
      [2, 2, 6],
    ]) {
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, count, gl.FLOAT, false, FLOATS * 4, from * 4);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, shape.index, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    const cast = { shape, vao, count: shape.index.length };
    this.casts.set(id, cast);
    return cast;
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
  private room(seat: Seat, w: number, h: number): Target {
    const { gl } = this;
    const target = this.targets[seat];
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
    const fresh = { w: size[0], h: size[1], many, one, texture, parts };
    this.targets[seat] = fresh;
    return fresh;
  }

  /** Paints a figure into its own picture; null when it is out of sight. */
  paint(
    programs: { head: Program; metal: Program },
    sitting: Sitting,
  ): Print | null {
    const { gl, model } = this;
    const { vp, raster, pose, unit, p, q, show, open = 0 } = sitting;
    if (!this.has(show)) return null;
    const cast = show === "head" ? null : this.cast(show);
    // Parts that are on their way reach further out than the whole.
    const age = sitting.age ?? 1e3;
    const wide = cast ? (age < 2.2 ? 1.9 : 1.06 + open * 0.6) : 1;
    const half = scale(cast ? cast.shape.half : HALF, wide);
    const stand = place(p, q);
    for (let i = 0; i < 12; i++) stand[i] *= unit;
    const clip = multiply(vp, stand);

    // The part of the screen it covers, in whole pixels.
    const low = [Infinity, Infinity];
    const high = [-Infinity, -Infinity];
    for (const corner of corners(half)) {
      const c = rotate(pose, corner);
      const at = (row: number) =>
        clip[row] * c[0] +
        clip[row + 4] * c[1] +
        clip[row + 8] * c[2] +
        clip[row + 12];
      const w = at(3);
      if (w < 0.25) {
        if (!FILM || sitting.seat < 2) return null;
        // A film may fly right through an extra: it can be anywhere, then.
        low.fill(0);
        high.splice(0, 2, raster.w, raster.h);
        break;
      }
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
    const target = this.room(sitting.seat, w, h);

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
    // (A crowd of small extras is another matter.)
    const few = FILM && sitting.seat === 2;
    if (few) {
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, w, h);
    }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (few) gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    const eye = scale(
      rotate([-q[0], -q[1], -q[2], q[3]], sub(sitting.eye, p)),
      1 / unit,
    );
    const program = cast ? programs.metal : programs.head;
    program.select();
    gl.uniformMatrix4fv(program.at("uClip"), false, multiply(crop, clip));
    gl.uniformMatrix3fv(program.at("uPose"), false, [
      ...rotate(pose, [1, 0, 0]),
      ...rotate(pose, [0, 1, 0]),
      ...rotate(pose, [0, 0, 1]),
    ]);
    gl.uniform3f(program.at("uEye"), ...eye);
    gl.uniform3f(program.at("uSway"), ...sitting.sway);
    if (cast) {
      const { time = 0 } = sitting;
      const { places, turns } = movesOf(
        show as ForgedId,
        cast.shape,
        age,
        open,
        time,
        sitting.now ?? NaN,
      );
      gl.enable(gl.CULL_FACE);
      gl.bindVertexArray(cast.vao);
      gl.uniform4fv(program.at("uAt"), places);
      gl.uniform4fv(program.at("uTurn"), turns);
      gl.uniform4f(program.at("uBirth"), ...sitting.birth, time % 1e4);
      gl.drawElements(gl.TRIANGLES, cast.count, gl.UNSIGNED_SHORT, 0);
    } else if (model) {
      // While it is only contour lines, they show on its far side too.
      const [scan] = sitting.birth;
      if (scan === 1) gl.enable(gl.CULL_FACE);
      gl.bindVertexArray(model.vao);
      this.maps.forEach((map, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, map);
      });
      gl.uniform1i(program.at("uShape"), 0);
      gl.uniform1i(program.at("uSkin"), 1);
      gl.uniform4f(program.at("uLow"), ...model.low, model.step);
      gl.uniform3f(program.at("uSignal"), ...rotate(pose, SIGNAL));
      gl.uniform4f(program.at("uBirth"), ...sitting.birth, 15);
      gl.drawElements(gl.TRIANGLES, model.count, gl.UNSIGNED_SHORT, 0);
    }

    gl.disable(gl.CULL_FACE);
    gl.disable(gl.DEPTH_TEST);
    gl.activeTexture(gl.TEXTURE0);
    // The four samples of each pixel become one: smooth edges.
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, target.many);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, target.one);
    const all = few ? [w, h] : [target.w, target.h];
    gl.blitFramebuffer(
      0,
      0,
      all[0],
      all[1],
      0,
      0,
      all[0],
      all[1],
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
      seat: sitting.seat,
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

  /** Puts a painted figure into the picture of the space. */
  stamp(program: Program, print: Print, level: number, opacity: number) {
    const { gl } = this;
    const target = this.targets[print.seat];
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
