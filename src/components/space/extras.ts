import type { Figure, FigureId } from "./figure";
import {
  add,
  compose,
  dot,
  multiply,
  place,
  rotate,
  scale,
  smooth,
  sub,
  turn,
  type Mat4,
  type Quat,
  type V3,
} from "./math";
import { TALL } from "./figure";

/*
  What only a film has (scripts/film, D43): more objects than the page's one,
  and flat pictures and words that hang in the same space, in any number.
  Each is drawn on its own, from far to near, with the depth of field of the
  rest. A film waits for every picture, so this need not be fast.

  Like film.ts this is in a film's build only.
*/

export type Extra = {
  /** A chrome object or the head; or a picture the film brought along
   *  (`window.spacePictures`); or neither: a plain, lit sheet. */
  show?: FigureId;
  picture?: string;
  /** Where its middle is, seen from the page's object, and how tall it is:
   *  both in heights of that object. */
  at?: V3;
  size?: number;
  /** Which way it is turned (yaw, pitch, roll) from facing the camera of
   *  the page. */
  turned?: V3;
  /** 1 is there, 0 is not. */
  fade?: number;

  /* An object: the same words as for the page's own (film.ts). */
  age?: number;
  open?: number;
  light?: number;
  signal?: number;
  sway?: V3;
  now?: number;

  /* A picture: which part of it (x, y, width, height, 0 to 1), its colour
     (a picture's own is multiplied by it), and for a plain sheet how many
     times wider it is than tall. */
  part?: readonly [number, number, number, number];
  tint?: V3;
  wide?: number;
  /** Moves it nearer (+) or further in the order of drawing, in units. */
  over?: number;
};

type Drawable = { depth: number; draw: () => void };
type Program = {
  select: () => void;
  at: (name: string) => WebGLUniformLocation | null;
};
type Picture = { handle: WebGLTexture; w: number; h: number };

/** The camera, and what the engine knows about its lens. */
export type Sight = {
  vp: Mat4;
  p: V3;
  forward: V3;
  /** 1 / focus, blur for near and for far things, the most (pixels). */
  lens: () => readonly [number, number, number, number];
  blur: (depth: number) => number;
  raster: () => { w: number; h: number };
  /** The page's object: its middle, the way it faces, and its height. */
  at: V3;
  q: Quat;
  tall: number;
  time: number;
};

const vertex = `#version 300 es
precision highp float;
uniform mat4 uClip;
uniform vec3 uQuad;    // width, height, how much larger for a soft edge
out vec2 vUv;
out float vDepth;
void main() {
  vec2 c = (vec2(gl_VertexID & 1, gl_VertexID >> 1) - .5) * (1. + 2. * uQuad.z);
  vUv = vec2(c.x + .5, .5 - c.y);
  gl_Position = uClip * vec4(c * uQuad.xy, 0., 1.);
  vDepth = gl_Position.w;
}`;

// The blur is a disc of samples, each from a smaller copy of the picture.
const fragment = `#version 300 es
precision highp float;
uniform sampler2D uMap;
uniform vec4 uPart;
uniform vec4 uTint;    // a colour, and how much of it is there
uniform vec4 uLens;
in vec2 vUv;
in float vDepth;
out vec4 color;
void main() {
  float d = uLens.x - 1. / max(vDepth, .05);
  float r = min(d > 0. ? d * uLens.z : -d * uLens.y, uLens.w);
  vec2 dx = dFdx(vUv), dy = dFdy(vUv);
  vec2 pixel = abs(dx) + abs(dy);
  int count = r > .6 ? 40 : 1;
  float wide = max(1., r * .42);
  vec4 sum = vec4(0.);
  for (int i = 0; i < count; i++) {
    float far = count == 1 ? 0. : r * sqrt((float(i) + .5) / float(count));
    float angle = float(i) * 2.399963;
    vec2 uv = vUv + (dx * cos(angle) + dy * sin(angle)) * far;
    vec2 edge = clamp((.5 - abs(uv - .5)) / (pixel * wide) + .5, 0., 1.);
    sum += textureGrad(uMap, uPart.xy + clamp(uv, 0., 1.) * uPart.zw,
      dx * uPart.zw * wide * .8, dy * uPart.zw * wide * .8) * edge.x * edge.y;
  }
  color = sum / float(count) * vec4(uTint.rgb, 1.) * uTint.a;
}`;

export class Extras {
  private readonly sheet: Program;
  private readonly pictures = new Map<string, Picture>();
  private readonly plain: Picture;
  private readonly empty: WebGLVertexArrayObject;

  constructor(
    private readonly gl: WebGL2RenderingContext,
    private readonly figure: Figure,
    private readonly programs: {
      head: Program;
      metal: Program;
      stamp: Program;
    },
    link: (sources: readonly string[]) => Program,
  ) {
    this.sheet = link([vertex, fragment]);
    this.empty = gl.createVertexArray();
    this.plain = this.keep(
      new ImageData(new Uint8ClampedArray([255, 255, 255, 255]), 1, 1),
    );
  }

  private keep(source: ImageData | HTMLCanvasElement): Picture {
    const { gl } = this;
    const handle = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, handle);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      source,
    );
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    if (sharp)
      gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 16);
    return { handle, w: source.width, h: source.height };
  }

  private picture(name: string | undefined) {
    if (!name) return this.plain;
    const known = this.pictures.get(name);
    if (known) return known;
    const brought = (
      globalThis as { spacePictures?: Record<string, HTMLCanvasElement> }
    ).spacePictures?.[name];
    if (!brought) throw new Error(`The film has no picture "${name}".`);
    const kept = this.keep(brought);
    this.pictures.set(name, kept);
    return kept;
  }

  /** Puts everything a shot adds in the list of what is drawn. */
  collect(list: Drawable[], cast: readonly Extra[], sight: Sight) {
    for (const extra of cast) {
      const { fade = 1, over = 0 } = extra;
      if (fade <= 0) continue;
      const p = add(
        sight.at,
        rotate(sight.q, scale(extra.at ?? [0, 0, 0], sight.tall)),
      );
      const depth = dot(sub(p, sight.p), sight.forward);
      const draw = extra.show
        ? () => this.stand(extra, extra.show!, p, depth, sight)
        : () => this.hang(extra, p, sight);
      list.push({ depth: depth - over, draw });
    }
  }

  private stand(
    extra: Extra,
    show: FigureId,
    p: V3,
    depth: number,
    sight: Sight,
  ) {
    const { gl, figure, programs } = this;
    const { size = 1, turned = [0, 0, 0], fade = 1 } = extra;
    const own = show === "head";
    const unit = (size * sight.tall) / (own ? TALL : 2);
    if (depth < -2 * size * sight.tall) return;
    const frame = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer;
    const age = extra.age ?? 1e3;
    const print = figure.paint(programs, {
      show,
      seat: 2,
      vp: sight.vp,
      eye: sight.p,
      raster: sight.raster(),
      p,
      q: sight.q,
      unit,
      pose: turn(...turned),
      sway: extra.sway ?? [0, 0, 0],
      birth: [
        own ? smooth(0, 2.6, age) : 1 - smooth(0.4, 2.4, age),
        extra.light ?? 1,
        extra.signal ?? 1,
      ],
      age,
      open: extra.open ?? 0,
      time: sight.time,
      now: extra.now,
      blur: sight.blur(Math.max(depth, 0.3)),
      most: Infinity,
    });
    const { w, h } = sight.raster();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, w, h);
    gl.enable(gl.BLEND);
    gl.bindVertexArray(this.empty);
    if (print) figure.stamp(programs.stamp, print, 1, fade);
  }

  private hang(extra: Extra, p: V3, sight: Sight) {
    const { gl, sheet } = this;
    const { size = 1, turned = [0, 0, 0], tint = [1, 1, 1], fade = 1 } = extra;
    const picture = this.picture(extra.picture);
    const part = extra.part ?? [0, 0, 1, 1];
    const tall = size * sight.tall;
    const wide =
      tall *
      (extra.wide ?? (picture.w * part[2]) / Math.max(1, picture.h * part[3]));
    const clip = multiply(
      sight.vp,
      place(p, compose(sight.q, turn(...turned))),
    );
    const lens = sight.lens();
    sheet.select();
    gl.bindVertexArray(this.empty);
    gl.bindTexture(gl.TEXTURE_2D, picture.handle);
    gl.uniformMatrix4fv(sheet.at("uClip"), false, clip);
    gl.uniform3f(sheet.at("uQuad"), wide, tall, 0.12);
    gl.uniform4f(sheet.at("uPart"), ...part);
    gl.uniform4f(sheet.at("uTint"), ...tint, fade);
    gl.uniform4f(sheet.at("uLens"), ...lens);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
