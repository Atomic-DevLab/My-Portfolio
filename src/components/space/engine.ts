import { Director } from "./director";
import * as head from "./figure";
import { Extras } from "./extras";
import { filmPose, shotNow, type Shot } from "./film";
import { FORGED } from "./forge";
import {
  add,
  clamp,
  dot,
  lerp,
  lookFrom,
  multiply,
  perspective,
  place,
  random,
  rotate,
  scale,
  smooth,
  spring,
  strike,
  sub,
  turn,
  compose,
  facing,
  type Mat4,
  type Quat,
  type V3,
} from "./math";
import { unpack } from "./model";
import type { FromSpace, ToSpace } from "./protocol";
import * as glsl from "./shaders";
import {
  escortOf,
  expectedSlot,
  FIELD,
  fieldOf,
  FOCAL,
  FOV,
  GALLERY,
  HALF,
  PICTURES,
  restPose,
  stationFor,
  type Drifter,
  type Escort,
  type Piece,
  type Slot,
  type Solid,
  type Station,
  type TextureId,
} from "./world";

/** Only true in the build a film is made of (film.ts). */
const FILM = process.env.FILM === "1";

/*
  Draws the space, frame by frame, with WebGL2 and no library. Far things
  are drawn first and near things over them (painter's order), each one a
  textured rectangle in 3D.

  It spends as little as it can: nothing until the page shows it, 60 frames
  a second while something moves, 30 while only the drift does, none while
  the tab is hidden. Pixels are what it spends most on, so each picture is
  drawn in up to three steps:
  1. what is far out of focus, at half size: it is blurred anyway;
  2. the rest over it, at full size at rest, and smaller in fast flight or
     when the graphics card falls behind;
  3. if that was smaller, the picture is brought up to the canvas's size.
*/

type Start = Extract<ToSpace, { type: "start" }>;

type Program = {
  select: () => void;
  at: (name: string) => WebGLUniformLocation | null;
};

/** Each kind of thing the space draws, and its pair of shaders. */
const SHADERS = {
  dark: [glsl.darkVertex, glsl.darkFragment],
  screen: [glsl.screenVertex, glsl.screenFragment],
  head: [head.headVertex, head.headFragment],
  metal: [head.metalVertex, head.metalFragment],
  stamp: [head.stampVertex, head.stampFragment],
  line: [glsl.lineVertex, glsl.lineFragment],
  lattice: [glsl.latticeVertex, glsl.latticeFragment],
  dust: [glsl.dustVertex, glsl.dustFragment],
  copy: [glsl.copyVertex, glsl.copyFragment],
} as const;
type ProgramId = keyof typeof SHADERS;
const PROGRAM_IDS = Object.keys(SHADERS) as ProgramId[];

type Texture = {
  handle: WebGLTexture;
  w: number;
  h: number;
  picture: boolean;
  /** When it arrived: a piece is never born before its picture is here. */
  since: number;
};

/** A station that is on screen: forming, there, or being left behind. */
type Live = {
  station: Station;
  slot: Slot;
  /** Pieces are placed with this: the slot's centre, and half its height. */
  centre: V3;
  unit: number;
  /** Sideways, a set spreads or closes up to fill its page's slot. */
  spread: number;
  q: Quat;
  /** When its pieces start to form; when it started to go. */
  born: number;
  gone: number;
  /** The lines behind the slot's plane, and those in front of it. */
  lines: { vao: WebGLVertexArrayObject; buffer: WebGLBuffer; count: number }[];
  /** Its solid things: one, and while the archive changes to another file,
   *  the one before it too. */
  figures: Standing[];
};

/** A figure that stands at a station. */
type Standing = {
  solid: Solid;
  born: number;
  gone: number;
  /** Which way it looks, and how fast that is changing. */
  gaze: Gaze | null;
  /** How fast it forms: one that takes another's place is quicker than one
   *  that is met on arrival. */
  pace: number;
  /** The canvas it is painted on (figure.ts). */
  seat: 0 | 1;
};

type Gaze = { yaw: number; vYaw: number; pitch: number; vPitch: number };

/** The screens beside one flight's path. */
type Passing = {
  /** How long it takes the last of them to start forming, in seconds. */
  spread: number;
  screens: readonly (Escort & { p: V3; q: Quat })[];
  born: number;
  /** When the flight is over, and they fade. */
  gone: number;
};

type Drawable = { depth: number; draw: () => void };

/** A picture that is drawn on before it is drawn itself. */
type Buffer = {
  frame: WebGLFramebuffer;
  texture: WebGLTexture;
  w: number;
  h: number;
};

const NEVER = 1e9;
/** Long enough ago that anything born then has finished forming. */
const LONG_AGO = -100;
/** How long the page's stills take to give way, in seconds (space.css). */
const HANDOVER = 1.5;
/** How bright the space stays behind a page's sections, which have panels,
 *  and behind the line that ends the page. */
const BELOW = 0.5;
const ENDING = 0.16;
const FRAME_FLOATS = 68;
/** The lens: how fast things blur in front of the plane in focus and behind
 *  it, and the most they ever do, in pixels on a screen 1080 high. In flight
 *  the room behind is nearly sharp. Once there is something to read, the
 *  lens opens wide (`rest`): only the page's own set stays sharp, and the
 *  room behind it melts into soft light, with nothing in it that could be
 *  taken for letters. */
const LENS = { near: 128, far: 52, rest: 300, limit: 44 };
/** How bright the room behind stays while there is something to read. */
const LOW = 0.6;
/** The size of the far picture, and how blurred a thing must be to go there
 *  (the same pixels). */
const FAR = 0.5;
const SOFT = 2;
/** The size of the picture in fast flight. */
const SWIFT = 0.7;

/** How the head stands when nobody points anywhere: seen a little from
 *  below, its face turned to the page's words. */
const HEAD_POSE = { yaw: -0.5, pitch: -0.14 };
/** How long a head takes to be scanned in, and an object to come together,
 *  in seconds. */
const SCAN = 2.6;
const JOIN = 2.4;
/** How often a clock that stands still is set, in milliseconds. */
const SET = 20_000;

const out = (t: number) => 1 - (1 - clamp(t)) ** 4;

export class Engine {
  private readonly gl: WebGL2RenderingContext;
  private readonly canvas: OffscreenCanvas | HTMLCanvasElement;
  private readonly frame = new Float32Array(FRAME_FLOATS);
  private readonly frameBuffer: WebGLBuffer;
  /** What is far out of focus; and the whole picture, when it is smaller
   *  than the canvas. */
  private far: Buffer | null = null;
  private whole: Buffer | null = null;
  /** The size in pixels of what is being drawn now. */
  private raster = { w: 1, h: 1 };
  /** Compiling on the graphics driver's own threads until it is done. */
  private readonly linking: Record<ProgramId, WebGLProgram>;
  private programs!: Record<ProgramId, Program>;
  private readonly empty: WebGLVertexArrayObject;
  private readonly dust: { vao: WebGLVertexArrayObject; count: number };
  private readonly textures = new Map<TextureId, Texture>();
  private readonly field: Drifter[];
  private readonly director = new Director();
  private readonly figure: head.Figure;
  /** When the figure arrived; and a promise while it is being unpacked. */
  private figureSince = NEVER;
  private unpacking: Promise<void> | null = null;
  private readonly small: boolean;
  private readonly timer: {
    ext: { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number };
    open: WebGLQuery[];
  } | null;

  private size = { w: 1, h: 1, ratio: 1 };
  /** Rendered pixels per screen pixel; drops when frames run late. */
  private quality = 1;
  /** When it may try to go up again, and how long it waits for the next
   *  try after that, in seconds. */
  private retry = 0;
  private patience = 30;
  private path = "/";
  private live: Live[] = [];
  private passing: Passing[] = [];
  private flights = 0;
  /** The archive's current file, and which canvas is next. */
  private file: string | null = null;
  private seats = 0;
  private pointer: [number, number] | null = null;
  private scroll = 0;
  private slotKnown: Slot | null = null;
  private text: readonly (Slot | null)[] = [];
  /** The screens of the page a link points at, how lit each one is, and how
   *  far all the others have stepped back (0 to 1). */
  private signs: readonly TextureId[] = [];
  private readonly lit = new Map<TextureId, number>();
  private hushed = 0;
  /** The menu is open over the page. */
  private back = false;
  private textLevel = 0;
  /** How fast things blur behind the plane in focus, right now. */
  private farBlur = LENS.far;
  /** The page's text was on screen before the flight to it. */
  private words = false;
  private still: boolean;
  private running = true;
  private slow = 1;
  private looping = false;
  private time = 0;
  private last = 0;
  private drawn = 0;
  private awake = 0;
  private ready = false;
  /** On screen: the page has shown it (its `show` message). */
  private shown = false;
  private before: Mat4 = new Float32Array(16);
  private late = 0;
  /** Frames still to draw before the page is told it can be seen. */
  private unseen = 0;
  /** The usual time between two frames while something moves, in ms. */
  private usual = 16.7;
  /** Layers left out while measuring (the lab's ?skip=), and for the stills
   *  (build-posters.mjs): "alone" leaves out all but the figure. */
  private readonly skip: ReadonlySet<string>;
  /** A film is being made (film.ts): what it wants to see now. */
  private shot: Shot | null = null;
  /** The bare background, without the dark: black, or white for a still. */
  private paper = 0;
  /** What a film adds to the space. */
  private extras: Extras | null = null;
  private stats = { frames: 0, since: 0, gpu: 0, samples: 0, screens: 0 };

  constructor(
    start: Start,
    private readonly reply: (message: FromSpace) => void,
  ) {
    this.canvas = start.canvas;
    const gl = this.canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "default",
    }) as WebGL2RenderingContext | null;
    if (!gl) throw new Error("WebGL2 is not available");
    this.gl = gl;
    this.small = start.small;
    this.skip = new Set(start.skip);
    this.still = start.still;
    this.field = fieldOf(start.small ? 20 : 52);
    this.figure = new head.Figure(gl, start.small);

    this.frameBuffer = gl.createBuffer();
    gl.bindBuffer(gl.UNIFORM_BUFFER, this.frameBuffer);
    gl.bufferData(gl.UNIFORM_BUFFER, this.frame.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, this.frameBuffer);

    this.linking = this.each((id) => this.link(SHADERS[id]));
    this.empty = gl.createVertexArray();
    this.dust = this.makeDust(start.small ? 90 : 220);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (this.skip.has("white")) this.paper = 1;

    const ext = start.debug
      ? gl.getExtension("EXT_disjoint_timer_query_webgl2")
      : null;
    this.timer = ext ? { ext, open: [] } : null;

    this.path = start.path;
    this.resize(start.width, start.height, start.ratio);
    this.settle(stationFor(start.path));
    this.wake();
  }

  receive(message: ToSpace) {
    switch (message.type) {
      case "texture":
        this.load(message.id, message.bitmap);
        break;
      case "figure":
        this.unpacking = unpack(message.shape).then((shape) => {
          this.figure.load(shape, message.maps);
          this.figureSince = this.shown ? this.time : LONG_AGO;
          this.unpacking = null;
          if (this.ready) this.rehearse("head");
          this.wake();
        });
        break;
      case "size":
        this.resize(message.width, message.height, message.ratio);
        break;
      case "page":
        this.slotKnown = message.slot;
        this.text = message.text;
        for (const live of this.live)
          if (live.gone === NEVER && message.slot)
            this.seat(live, message.slot);
        break;
      case "file":
        this.showFile(message.path);
        break;
      case "look":
        this.signs = message.path ? stationFor(message.path).signs : [];
        break;
      case "back":
        this.back = message.on;
        break;
      case "show":
        // The figure may have been handed over only just before.
        if (this.unpacking)
          void this.unpacking.then(() => {
            this.show(message.waiting);
            this.wake();
          });
        else this.show(message.waiting);
        break;
      case "go":
        this.words = message.words ?? false;
        this.go(message.path, message.seconds, message.form);
        break;
      case "scroll":
        this.scroll = message.y;
        break;
      case "pointer":
        this.pointer = [message.x, message.y];
        break;
      case "still":
        this.still = message.on;
        break;
      case "slow":
        this.slow = message.factor;
        break;
      case "run":
        this.running = message.on;
        break;
    }
    this.wake();
  }

  /* --- Set up ------------------------------------------------------------ */

  private each<T>(make: (id: ProgramId) => T) {
    return Object.fromEntries(
      PROGRAM_IDS.map((id) => [id, make(id)]),
    ) as Record<ProgramId, T>;
  }

  /** Starts a program. Nothing may be asked about it until `linked`. */
  private link([vertex, fragment]: readonly string[]) {
    const { gl } = this;
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("No shader");
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    return program;
  }

  /**
   * True once every program is ready. Compiling takes the driver up to a
   * tenth of a second each, on threads of its own; asking for a result
   * before it is there makes the whole browser wait (seven dropped frames
   * in a row in the intro, measured 2026-12-22). This asks only whether
   * they are done, which never waits.
   */
  private linked() {
    const { gl } = this;
    const done = gl.getExtension("KHR_parallel_shader_compile");
    return (
      !done ||
      PROGRAM_IDS.every((id) =>
        gl.getProgramParameter(this.linking[id], done.COMPLETION_STATUS_KHR),
      )
    );
  }

  private program(program: WebGLProgram): Program {
    const { gl } = this;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const logs = (gl.getAttachedShaders(program) ?? [])
        .map((shader) => gl.getShaderInfoLog(shader))
        .join("\n");
      throw new Error(`Shader: ${gl.getProgramInfoLog(program)}\n${logs}`);
    }
    const block = gl.getUniformBlockIndex(program, "Frame");
    if (block !== gl.INVALID_INDEX) gl.uniformBlockBinding(program, block, 0);
    const known = new Map<string, WebGLUniformLocation | null>();
    // Not called by its own name: React's development tools take any call
    // that starts with "use" for a hook, and wrap it.
    const select = gl.useProgram.bind(gl);
    return {
      select: () => select(program),
      at: (name) => {
        if (!known.has(name))
          known.set(name, gl.getUniformLocation(program, name));
        return known.get(name) ?? null;
      },
    };
  }

  private makeDust(count: number) {
    const { gl } = this;
    const next = random(7);
    const data = new Float32Array(count * 4).map(() => next());
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(0, 1);
    return { vao, count };
  }

  private load(id: TextureId, bitmap: ImageBitmap) {
    const { gl } = this;
    const handle = this.textures.get(id)?.handle ?? gl.createTexture();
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
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    // Keeps a screen seen at an angle sharp along its length.
    const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    if (sharp)
      gl.texParameterf(
        gl.TEXTURE_2D,
        sharp.TEXTURE_MAX_ANISOTROPY_EXT,
        this.small ? 2 : 6,
      );
    this.textures.set(id, {
      handle,
      w: bitmap.width,
      h: bitmap.height,
      picture: (PICTURES as readonly string[]).includes(id),
      // What was here before the space was shown has always been here.
      since:
        this.textures.get(id)?.since ?? (this.shown ? this.time : LONG_AGO),
    });
    bitmap.close();
  }

  private resize(width: number, height: number, ratio: number) {
    this.size = { w: width, h: height, ratio };
    const w = Math.max(2, Math.round(width * ratio));
    const h = Math.max(2, Math.round(height * ratio));
    this.canvas.width = w;
    this.canvas.height = h;
    this.raster = { w, h };
    this.far = this.buffer(this.far, Math.ceil(w * FAR), Math.ceil(h * FAR));
    this.whole = this.buffer(this.whole, w, h);
    for (const live of this.live) this.seat(live, live.slot);
  }

  private buffer(old: Buffer | null, w: number, h: number): Buffer {
    const { gl } = this;
    if (old?.w === w && old.h === h) return old;
    if (old) {
      gl.deleteFramebuffer(old.frame);
      gl.deleteTexture(old.texture);
    }
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0,
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { frame, texture, w, h };
  }

  /* --- Stations ---------------------------------------------------------- */

  /** World units per CSS pixel at the plane in focus. */
  private get unit() {
    return (2 * HALF) / this.size.h;
  }

  /** Stands the camera at a station whose set has long been there. */
  private settle(station: Station) {
    for (const live of this.live) this.drop(live);
    this.live = [];
    this.passing = [];
    this.director.cut(station);
    this.arrive(station, LONG_AGO);
  }

  /**
   * The page shows the space now. Over a finished page everything already
   * stands, just as in the still pictures it takes over from. Behind the
   * intro's box the camera waits far away instead, while the screens along
   * its way form one by one.
   */
  private show(waiting: boolean) {
    if (this.shown) return;
    this.shown = true;
    this.unseen = 2;
    if (this.still) return;
    if (!waiting) {
      // The stills lie over it for a moment more: it must not move yet.
      this.director.freeze(HANDOVER);
      return;
    }
    for (const live of this.live) this.drop(live);
    this.live = [];
    this.director.hold(stationFor(this.path), this.time);
    this.escort(NEVER, 1.7);
  }

  private go(path: string, seconds: number, form: number) {
    const { director, time } = this;
    const station = stationFor(path);
    if (director.held && path === this.path) {
      // The intro's box has folded: the camera flies the rest of the way.
      director.release(time, seconds);
      for (const group of this.passing) group.gone = time + seconds;
      this.arrive(station, form);
      return;
    }
    if (path === this.path && this.live.some((live) => live.gone === NEVER))
      return;
    this.path = path;
    this.slotKnown = null;
    this.scroll = 0;
    this.signs = [];
    if (this.still || !this.shown) {
      this.settle(station);
      return;
    }
    this.recover();
    for (const live of this.live) if (live.gone === NEVER) live.gone = time;
    director.fly(station, time, seconds);
    this.escort(seconds, 0.7);
    this.arrive(station, form);
  }

  /** Hangs screens along the path the camera is about to fly. */
  private escort(seconds: number, spread: number) {
    const { time } = this;
    for (const group of this.passing) group.gone = Math.min(group.gone, time);
    this.flights += 1;
    this.passing.push({
      born: time,
      gone: time + seconds,
      spread,
      screens: escortOf(this.small ? 9 : 18, this.flights * 31).flatMap(
        (item) => {
          const place = this.director.along(item.along);
          if (!place) return [];
          const q = facing(place.dir);
          return {
            ...item,
            p: add(place.p, rotate(q, [item.off[0], item.off[1], 0])),
            q: compose(q, turn(item.lean)),
          };
        },
      ),
    });
  }

  private arrive(station: Station, delay: number) {
    const { gl } = this;
    const live: Live = {
      station,
      slot: { x: 0, y: 0, w: 1, h: 1 },
      centre: station.at,
      unit: 1,
      spread: 1,
      q: turn(station.yaw),
      born: this.time + delay,
      gone: NEVER,
      lines: [0, 1].map(() => ({
        vao: gl.createVertexArray(),
        buffer: gl.createBuffer(),
        count: 0,
      })),
      figures: [],
    };
    const solid = this.solidOf(station);
    if (solid) live.figures.push(this.stand(solid, live.born + solid.born));
    this.seat(
      live,
      this.slotKnown ?? expectedSlot(station.id, this.size.w, this.size.h),
    );
    this.live.push(live);
  }

  /** What stands at a station: in the archive, the current file's object. */
  private solidOf(station: Station) {
    if (station.id !== "work" || !this.file) return station.figure;
    const { figure } = stationFor(this.file);
    return figure && { ...figure, wide: true };
  }

  private stand(solid: Solid, born: number, pace = 1): Standing {
    this.seats += 1;
    return {
      solid,
      born,
      gone: NEVER,
      gaze: null,
      pace,
      seat: (this.seats % 2) as 0 | 1,
    };
  }

  /** The archive shows another file: its object takes the place of the last. */
  private showFile(path: string) {
    if (path === this.file) return;
    this.file = path;
    for (const live of this.live) {
      if (live.station.id !== "work" || live.gone !== NEVER) continue;
      const solid = this.solidOf(live.station);
      const last = live.figures.at(-1);
      if (!solid || last?.solid.show === solid.show) continue;
      if (last) last.gone = this.time;
      const now = this.still || !this.shown;
      live.figures = now || !last ? [] : [last];
      live.figures.push(this.stand(solid, now ? LONG_AGO : this.time, 1.5));
    }
  }

  private drop(live: Live) {
    for (const { vao, buffer } of live.lines) {
      this.gl.deleteVertexArray(vao);
      this.gl.deleteBuffer(buffer);
    }
  }

  /** Fits a station's set into its page's slot. */
  private seat(live: Live, slot: Slot) {
    const { unit, size } = this;
    live.slot = slot;
    live.unit = (slot.h * unit) / 2;
    live.spread = clamp(slot.w / slot.h / live.station.shape, 0.76, 1.24);
    live.centre = add(
      live.station.at,
      rotate(live.q, [
        (slot.x + slot.w / 2 - size.w / 2) * unit,
        -(slot.y + slot.h / 2 - size.h / 2) * unit,
        0,
      ]),
    );
    this.string(live);
  }

  /** Where a piece hangs in the world. */
  private hang(live: Live, piece: Piece): { p: V3; w: number; q: Quat } {
    const q = compose(
      live.q,
      turn(piece.yaw ?? 0, piece.pitch ?? 0, piece.roll ?? 0),
    );
    if (piece.edge === undefined) {
      return {
        p: add(
          live.centre,
          rotate(live.q, [
            piece.at[0] * live.unit * live.spread,
            piece.at[1] * live.unit,
            piece.at[2] * live.unit,
          ]),
        ),
        w: piece.w * live.unit,
        q,
      };
    }
    const side =
      piece.edge *
      Math.tan(FOV / 2) *
      (FOCAL - piece.at[2]) *
      (this.size.w / this.size.h);
    return {
      p: add(
        live.station.at,
        rotate(live.q, [side + piece.at[0], piece.at[1], piece.at[2]]),
      ),
      w: piece.w,
      q,
    };
  }

  /** Builds a station's lines: the links in its set, and the rails. */
  private string(live: Live) {
    const { gl } = this;
    const behind: number[] = [];
    const before: number[] = [];
    let data = behind;
    const node = 0.026;
    const line = (
      points: readonly V3[],
      life: { born: number; level: number; signal: number; nodes: boolean },
    ) => {
      let run = 0;
      const push = (a: V3, b: V3, thick: number, from: number, to: number) =>
        data.push(
          ...a,
          ...b,
          from,
          to,
          thick,
          life.signal,
          live.born + life.born,
          life.level,
        );
      points.forEach((point, i) => {
        if (i === 0) return;
        const before = points[i - 1];
        const far = Math.hypot(...sub(point, before));
        push(before, point, 0, run, run + far);
        run += far;
      });
      if (!life.nodes) return;
      for (const [end, at] of [
        [points[0], 0],
        [points[points.length - 1], run],
      ] as const) {
        const half = rotate(live.q, [node * live.unit * 0.5, 0, 0]);
        push(sub(end, half), add(end, half), node * live.unit * 0.5, at, at);
      }
    };
    for (const link of live.station.links) {
      data = link.points[link.points.length - 1][2] > 0 ? before : behind;
      line(
        link.points.map((point) =>
          add(
            live.centre,
            rotate(live.q, [
              point[0] * live.unit * live.spread,
              point[1] * live.unit,
              point[2] * live.unit,
            ]),
          ),
        ),
        {
          born: link.born,
          level: link.level ?? 1,
          signal: link.signal ? 1 : 0,
          nodes: true,
        },
      );
    }
    data = behind;
    // Rails that run into the distance: they give the depth a direction.
    const aspect = this.size.w / this.size.h;
    const reach = HALF * aspect;
    for (const [x, y, signal] of [
      [-1.16, -1.05, 0],
      [1.2, -1.02, 1],
      [-1.24, 1.12, 1],
      [1.14, 1.16, 0],
    ])
      line(
        [6, -34].map((z) =>
          add(live.station.at, rotate(live.q, [x * reach, y * HALF, z])),
        ),
        { born: 0.2, level: 0.34, signal, nodes: false },
      );

    [behind, before].forEach((points, i) => {
      const set = live.lines[i];
      gl.bindVertexArray(set.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, set.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
      for (const [at, count, from] of [
        [0, 3, 0],
        [1, 3, 3],
        [2, 4, 6],
        [3, 2, 10],
      ]) {
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, count, gl.FLOAT, false, 12 * 4, from * 4);
        gl.vertexAttribDivisor(at, 1);
      }
      set.count = points.length / 12;
    });
  }

  /* --- The loop ---------------------------------------------------------- */

  private wake() {
    this.awake = 0.6;
    if (this.looping || !this.running) return;
    this.looping = true;
    this.last = 0;
    this.next();
  }

  private next() {
    // A worker has its own requestAnimationFrame in every current browser.
    if (typeof requestAnimationFrame === "function")
      requestAnimationFrame((now) => this.tick(now));
    else setTimeout(() => this.tick(performance.now()), 16);
  }

  private tick(now: number) {
    if (!this.running) {
      this.looping = false;
      return;
    }
    if (!this.shown) {
      // Nobody sees it yet. Once everything is here, one frame makes the
      // graphics card ready; then it waits to be shown.
      this.looping = false;
      if (this.ready || !this.furnished()) return;
      if (!this.linked()) {
        setTimeout(() => this.wake(), 16);
        return;
      }
      try {
        this.programs = this.each((id) => this.program(this.linking[id]));
      } catch (error) {
        this.running = false;
        this.reply({ type: "failed", reason: String(error) });
        return;
      }
      // Both ways of drawing it, so neither has a first time in a flight.
      this.render(0, SWIFT);
      this.render(0);
      this.rehearse("head");
      const own = stationFor(this.path).figure?.show;
      if (own && own !== "head") this.rehearse(own);
      this.ready = true;
      this.forgeRest();
      this.reply({ type: "ready" });
      return;
    }
    const gap = this.last ? now - this.last : 16.7;
    const forming = this.live.some(
      (live) => live.gone !== NEVER || this.time < live.born + 3.4,
    );
    const busy = this.director.busy || forming || this.awake > 0 || FILM;
    // Only the drift moves: every second frame is enough.
    if (!busy && gap < 30) {
      this.next();
      return;
    }
    this.last = now;
    // A late frame: the browser was busy with something else. Going on from
    // almost where the last one was reads as a slower moment; catching up
    // would read as a jump.
    if (busy && gap < 50) this.usual = lerp(this.usual, gap, 0.08);
    const step = FILM ? gap : Math.min(gap, busy ? this.usual * 1.5 : 50);
    const dt = step / 1000 / this.slow;
    this.awake -= gap / 1000;
    this.time += dt;
    if (busy) this.adapt(gap);
    this.render(dt);
    // By the second frame the first one is on screen.
    if (this.unseen > 0) {
      this.unseen -= 1;
      if (this.unseen === 0) this.reply({ type: "shown" });
    }
    // Measuring: draw it again and again, so the graphics card runs at full
    // speed and its times mean something.
    if (this.skip.has("load")) for (let i = 0; i < 7; i++) this.render(0);
    if (this.still && !forming && this.awake <= 0) {
      // The picture that stays is never a reduced one.
      if (this.quality < 1) this.render(0, 1);
      this.looping = false;
      if (stationFor(this.path).figure?.show === "clock")
        setTimeout(() => this.wake(), SET);
      return;
    }
    this.next();
  }

  /** Whether a layer is left out. */
  private without(layer: string) {
    if (FILM && this.shot?.bare) {
      // A film's empty stage (film.ts).
      if (layer === "hands") return false;
      if (layer === "head") return !!this.shot.gone;
      const air = layer === "dark" || layer === "dust";
      return !air || this.shot.paper !== undefined;
    }
    return this.skip.has(layer) || (this.skip.has("alone") && layer !== "head");
  }

  /** The current page's set has every screen and picture it needs. */
  private furnished() {
    return stationFor(this.path).pieces.every((piece) =>
      this.textures.has(piece.show),
    );
  }

  /** Late frames while moving: draw fewer pixels from now on. */
  private adapt(gap: number) {
    if (this.skip.has("load")) return;
    this.late = lerp(this.late, gap > 21 && gap < 120 ? 1 : 0, 0.06);
    if (this.late > 0.42 && this.quality > 0.6) {
      this.quality = Math.max(0.6, this.quality * 0.86);
      this.late = 0;
      this.retry = this.time + this.patience;
      this.patience *= 2;
    }
  }

  /** The machine may only have been busy for a moment: a new flight is a
   *  good time to try the next size up. */
  private recover() {
    if (this.quality === 1 || this.time < this.retry) return;
    this.quality = Math.min(1, this.quality / 0.86);
  }

  private render(dt: number, scale?: number) {
    const { gl, director, time, canvas } = this;
    // Scale the timer's answer (nanoseconds) and keep a running mean.
    this.readTimer();
    const query =
      this.timer && this.timer.open.length < 24 ? gl.createQuery() : null;
    if (query && this.timer)
      gl.beginQuery(this.timer.ext.TIME_ELAPSED_EXT, query);

    director.update(time, dt, {
      pointer: this.pointer ?? [0, 0],
      scroll: this.scroll * this.unit,
      back: this.back,
      still: this.still,
    });
    const aspect = canvas.width / canvas.height;
    if (FILM) this.film(aspect);
    const forward = rotate(director.q, [0, 0, -1]);
    const view = lookFrom(director.p, director.q);
    const vp = multiply(perspective(director.fov, aspect, 0.2, 90), view);
    const { far, whole } = this;
    if (!far || !whole) return;

    // Fast things are never seen sharp. Nor is the take-off, behind the old
    // page's exit: it asks the most of the graphics card, which idled until
    // the click and is still at its slowest (measured 2026-12-22).
    const swift = Math.max(smooth(0.04, 0.3, director.pace), director.leaving);
    const fine = FILM ? 1 : (scale ?? this.quality * lerp(1, SWIFT, swift));
    const full = fine > 0.99;
    const near = {
      w: full ? canvas.width : Math.ceil(canvas.width * fine),
      h: full ? canvas.height : Math.ceil(canvas.height * fine),
    };

    this.raster = near;
    this.writeText(dt);
    this.light(dt);
    const list: Drawable[] = [];
    if (!this.without("field")) this.collectField(list, forward);
    if (!this.without("passing")) this.collectPassing(list, forward);
    this.live = this.live.filter((live) =>
      this.collectLive(list, live, forward),
    );
    // There are two canvases: a third figure is long out of sight.
    for (const [live, figure] of this.live
      .flatMap((live) => live.figures.map((one) => [live, one] as const))
      .slice(-2))
      this.collectFigure(list, live, figure, vp, dt);
    if (FILM) this.collectExtras(list, vp, forward);
    list.sort((a, b) => b.depth - a.depth);
    // Behind the plane in focus, the further away the more blurred: what
    // belongs in the far picture comes first in the list.
    const limit = 1 / Math.max(0.01, 1 / director.focus - SOFT / this.farBlur);
    const split = list.findIndex((item) => item.depth < limit);
    const from = split < 0 ? list.length : split;

    // 1. The dark, and all that is far out of focus.
    this.raster = far;
    this.writeFrame(vp, forward);
    gl.bindFramebuffer(gl.FRAMEBUFFER, far.frame);
    gl.viewport(0, 0, far.w, far.h);
    gl.disable(gl.BLEND);
    if (!this.without("dark")) this.drawDark(vp);
    else {
      const paper = this.shot?.paper ?? this.paper;
      gl.clearColor(paper, paper, paper, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.clearColor(0, 0, 0, 0);
    }
    gl.enable(gl.BLEND);
    for (let i = 0; i < from; i++) list[i].draw();

    // 2. Everything else, over it.
    this.raster = near;
    this.writeFrame(vp, forward);
    gl.bindFramebuffer(gl.FRAMEBUFFER, full ? null : whole.frame);
    gl.viewport(0, 0, near.w, near.h);
    gl.disable(gl.BLEND);
    this.copy(far, far);
    gl.enable(gl.BLEND);
    if (!this.without("lattice")) this.drawLattice();
    if (!this.without("dust")) this.drawDust();
    for (let i = from; i < list.length; i++) list[i].draw();

    // 3. Up to the canvas's size.
    if (!full) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.BLEND);
      this.copy(whole, near);
    }

    if (query && this.timer) {
      gl.endQuery(this.timer.ext.TIME_ELAPSED_EXT);
      this.timer.open.push(query);
    }
    // Streaks: the camera as it was about a frame and a half ago.
    this.before = vp;
    this.drawn += 1;
    this.report(list.length);
  }

  /** A film's shot takes over the camera (film.ts). */
  private film(aspect: number) {
    if (!FILM) return;
    const { director } = this;
    this.shot = shotNow();
    const live = this.live.at(-1);
    const solid = live && this.solidOf(live.station);
    if (!this.shot?.hold || !live || !solid) return;
    const [side, up] = rotate(
      [-live.q[0], -live.q[1], -live.q[2], live.q[3]],
      sub(live.centre, live.station.at),
    );
    const pose = filmPose(
      this.shot,
      director,
      { at: live.centre, q: live.q, tall: solid.size * live.unit, side, up },
      aspect,
    );
    director.p = pose.p;
    director.q = pose.q;
    director.fov = pose.fov;
    director.focus = pose.focus;
  }

  /** The objects, pictures and words a film's shot brings along. */
  private collectExtras(list: Drawable[], vp: Mat4, forward: V3) {
    if (!FILM) return;
    const live = this.live.at(-1);
    const solid = live && this.solidOf(live.station);
    const cast = this.shot?.cast;
    if (!cast || !live || !solid) return;
    this.extras ??= new Extras(this.gl, this.figure, this.programs, (from) =>
      this.program(this.link(from)),
    );
    const { director } = this;
    this.extras.collect(list, cast, {
      vp,
      p: director.p,
      forward,
      lens: () => {
        const px = this.raster.h / 1080;
        return [
          1 / director.focus,
          this.nearBlur * px,
          this.farBlur * px,
          LENS.limit * px,
        ];
      },
      blur: (depth) => this.blur(depth),
      raster: () => this.raster,
      at: live.centre,
      q: live.q,
      tall: solid.size * live.unit,
      time: this.time,
    });
  }

  /** Fills the picture with the part of a buffer that was drawn on. */
  private copy(from: Buffer, part: { w: number; h: number }) {
    const { gl } = this;
    const { copy } = this.programs;
    copy.select();
    gl.bindVertexArray(this.empty);
    gl.bindTexture(gl.TEXTURE_2D, from.texture);
    gl.uniform2f(copy.at("uSpan"), part.w / from.w, part.h / from.h);
    gl.uniform2f(
      copy.at("uLast"),
      (part.w - 0.5) / from.w,
      (part.h - 0.5) / from.h,
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** The room behind the words goes dark as they are born, which is before
   *  the camera has quite landed. */
  private writeText(dt: number) {
    const reading =
      this.slotKnown !== null &&
      !this.back &&
      (this.words || this.director.landed > 0.55);
    const share = this.still ? 1 : this.words ? 0.2 : 0.06;
    this.textLevel = lerp(
      this.textLevel,
      reading ? 1 : 0,
      // A film draws the space several times for one picture.
      FILM ? 1 - (1 - share) ** (dt * 60) : share,
    );
    this.farBlur = lerp(LENS.far, LENS.rest, this.textLevel);
    if (FILM && this.shot) {
      // A film's shot shows the room, not the page's words.
      this.textLevel *= 1 - (this.shot.clear ?? 0);
      this.farBlur *= this.shot.blur ?? 1;
    }
  }

  /** The visitor points at a link: its page's screens come up to light, and
   *  the others step back. */
  private light(dt: number) {
    const { lit, signs } = this;
    const step = this.still ? 1 : 1 - Math.exp(-dt * 7);
    this.hushed = lerp(this.hushed, signs.length ? 1 : 0, step);
    for (const id of new Set([...signs, ...lit.keys()])) {
      const to = signs.includes(id) ? 1 : 0;
      const now = lerp(lit.get(id) ?? 0, to, step);
      if (to === 0 && now < 0.005) lit.delete(id);
      else lit.set(id, now);
    }
  }

  /** How lit a screen is (0 to 1), and what that does to its brightness. */
  private lamp(id: TextureId) {
    const light = this.lit.get(id) ?? 0;
    return {
      light,
      level: 1 + light * 0.95 - this.hushed * (1 - light) * 0.5,
    };
  }

  private writeFrame(vp: Mat4, forward: V3) {
    const { gl, frame, director, raster, size } = this;
    const px = raster.h / size.h;
    const tall = raster.h / 1080;
    frame.set(vp, 0);
    frame.set(this.drawn ? this.before : vp, 16);
    frame.set([...director.p, this.time], 32);
    frame.set([...forward, director.pace], 36);
    frame.set(
      [
        1 / director.focus,
        this.nearBlur * tall,
        this.farBlur * tall,
        LENS.limit * tall,
      ],
      40,
    );
    frame.set([raster.w, raster.h, px, tall], 44);
    // The page's text moves with the scroll; the boxes follow it.
    const box = (slot: Slot | null | undefined) =>
      slot
        ? [
            slot.x * px,
            raster.h - (slot.y + slot.h - this.scroll) * px,
            (slot.x + slot.w) * px,
            raster.h - (slot.y - this.scroll) * px,
          ]
        : [-9e5, -9e5, -8e5, -8e5];
    const station = stationFor(this.path);
    const narrow = size.w < 1024 ? station.narrow : undefined;
    const behind = lerp(1, narrow ?? station.behind, this.textLevel);
    const below = lerp(1, BELOW, this.textLevel);
    const ending = lerp(1, ENDING, this.textLevel);
    frame.set(box(this.text[0]), 48);
    frame.set(box(this.text[1]), 52);
    frame.set(box(this.text[2]), 56);
    // On a phone the words begin right under the set: a tighter edge.
    frame.set([behind, below, ending, (this.small ? 30 : 90) * px], 60);
    frame.set(box(this.text[3]), 64);
    gl.bindBuffer(gl.UNIFORM_BUFFER, this.frameBuffer);
    gl.bufferSubData(gl.UNIFORM_BUFFER, 0, frame);
  }

  /* --- What is drawn ----------------------------------------------------- */

  private drawDark(vp: Mat4) {
    const { gl } = this;
    const { dark } = this.programs;
    const live = this.live.at(-1);
    dark.select();
    gl.bindVertexArray(this.empty);
    if (live) {
      // The light stands behind the set, so the figure is seen against it.
      const p = add(
        live.centre,
        rotate(live.q, [0.15 * live.unit, 0.2 * live.unit, -2]),
      );
      const w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
      const x = (vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12]) / w;
      const y = (vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13]) / w;
      const on = w > 0.5 ? smooth(0, 1.4, this.time - live.born) : 0;
      gl.uniform4f(
        dark.at("uLight"),
        x / 2 + 0.5,
        y / 2 + 0.5,
        0.52,
        // A film's shot can put it out.
        on * 0.95 * (this.shot?.air ?? 1),
      );
    } else gl.uniform4f(dark.at("uLight"), 0.5, 0.5, 0.6, 0.35);
    gl.drawArrays(gl.TRIANGLES, 0, glsl.DARK_VERTICES);
  }

  private drawLattice() {
    const { gl } = this;
    this.programs.lattice.select();
    gl.bindVertexArray(this.empty);
    gl.drawArrays(gl.POINTS, 0, 13 * 7 * 10);
  }

  private drawDust() {
    const { gl, dust } = this;
    this.programs.dust.select();
    gl.bindVertexArray(dust.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, dust.count);
  }

  /** A small screen's foreground is blurred a little less. */
  private get nearBlur() {
    const near = this.small ? 90 : LENS.near;
    return FILM ? near * (this.shot?.near ?? 1) : near;
  }

  /** The blur radius at a distance, as the shaders work it out (pixels). */
  private blur(depth: number) {
    const d = 1 / this.director.focus - 1 / Math.max(depth, 0.05);
    const wide = d > 0 ? d * this.farBlur : -d * this.nearBlur;
    return (Math.min(wide, LENS.limit) * this.raster.h) / 1080;
  }

  /** Pixels per world unit at a distance. */
  private scaleAt(depth: number) {
    return this.raster.h / (2 * Math.tan(this.director.fov / 2) * depth);
  }

  private collectField(list: Drawable[], forward: V3) {
    const { director, time } = this;
    const centre = add(director.p, [
      forward[0] * (FIELD[2] / 2 - 4),
      forward[1] * 4,
      forward[2] * (FIELD[2] / 2 - 4),
    ]);
    const wrap = (value: number, box: number) =>
      value - Math.floor(value / box + 0.5) * box;
    for (const item of this.field) {
      const texture = this.textures.get(item.show);
      if (!texture) continue;
      const rel: V3 = [0, 1, 2].map((i) =>
        wrap(item.at[i] + item.drift[i] * time - centre[i], FIELD[i]),
      ) as unknown as V3;
      const p = add(centre, rel);
      const depth = dot(sub(p, director.p), forward);
      if (depth < 1.1 || depth > 44) continue;
      const wall = Math.max(
        Math.abs(rel[0]) / FIELD[0],
        Math.abs(rel[1]) / FIELD[1],
        Math.abs(rel[2]) / FIELD[2],
      );
      // At rest nothing drifts between the camera and the page's own set.
      const rest = (1 - director.pace) * (1 - director.adrift);
      const fade =
        (1 - smooth(0.4, 0.49, wall)) *
        (1 - smooth(26, 44, depth)) *
        smooth(1.1, 3, depth) *
        lerp(1, 0.55 * smooth(19, 27, depth), smooth(0.2, 0.9, rest)) *
        (this.still ? 1 : smooth(0, 1.6, time - texture.since));
      if (fade < 0.01) continue;
      this.add(list, texture, {
        p,
        q: item.q,
        w: item.w,
        part: item.part,
        bend: item.bend,
        depth,
        level:
          item.level *
          (this.shot?.room ?? 1) *
          lerp(1, LOW, this.textLevel) *
          lerp(0.62, 1.15, Math.max(director.pace, director.adrift * 0.6)),
        opacity: fade,
        phase: item.phase,
        birth: [1, 1, 1, 0],
      });
    }
  }

  /** The screens beside the flight's path. */
  private collectPassing(list: Drawable[], forward: V3) {
    const { director, time } = this;
    this.passing = this.passing.filter((group) => time < group.gone + 0.9);
    for (const group of this.passing) {
      const opacity = 1 - smooth(-0.3, 0.8, time - group.gone);
      for (const item of group.screens) {
        const texture = this.textures.get(item.show);
        const depth = dot(sub(item.p, director.p), forward);
        if (!texture || depth < 0.8) continue;
        const age =
          time -
          Math.max(group.born + item.along * group.spread, texture.since);
        if (age < 0) continue;
        this.add(list, texture, {
          p: item.p,
          q: item.q,
          w: item.w,
          part: item.part,
          bend: 0,
          depth,
          level: 1.1,
          opacity: opacity * smooth(0.8, 2.2, depth) * smooth(0, 0.4, age),
          phase: item.phase,
          birth: [
            out(age / 0.7),
            clamp((age - 0.15) / 0.8),
            strike((age - 0.5) / 0.3),
            Math.exp(-age * 3),
          ],
        });
      }
    }
  }

  /** Adds one station's pieces; false once it is gone for good. */
  private collectLive(list: Drawable[], live: Live, forward: V3): boolean {
    const { director, time } = this;
    const leaving = time - live.gone;
    if (leaving > 1.5) {
      this.drop(live);
      return false;
    }
    const opacity = 1 - smooth(0.35, 1.4, leaving);
    const { station } = live;
    station.pieces.concat(station.edges).forEach((piece, i) => {
      const texture = this.textures.get(piece.show);
      if (!texture || this.without(piece.show)) return;
      if (piece.wide && this.size.w < 1024) return;
      const age = time - Math.max(live.born + piece.born, texture.since + 0.05);
      if (age < 0 && !this.still) return;
      const { p, w, q } = this.hang(live, piece);
      // Each piece floats a little on its own.
      const float = this.still ? 0 : smooth(0, 1, director.breath);
      const sway = turn(
        Math.sin(time * 0.37 + i * 1.7) * 0.02 * float,
        Math.sin(time * 0.29 + i * 2.3) * 0.012 * float,
        (piece.spin ?? 0) * (this.still ? 0 : time),
      );
      const at = add(
        p,
        rotate(live.q, [
          0,
          Math.sin(time * 0.43 + i * 2.1) * 0.022 * live.unit * float,
          0,
        ]),
      );
      const depth = dot(sub(at, director.p), forward);
      if (depth < 0.7) return;
      const done = this.still;
      const birth: [number, number, number, number] = done
        ? [1, 1, 1, 0]
        : [
            out(age / 0.9),
            clamp((age - 0.35) / 1.1),
            strike((age - 0.95) / 0.42),
            Math.exp(-Math.max(0, age - 0.1) * 3),
          ];
      const near = smooth(0.7, 2.2, depth);
      const lamp = this.lamp(piece.show);
      this.add(list, texture, {
        p: at,
        q: compose(q, sway),
        w,
        part: piece.part,
        bend: piece.bend ?? 0,
        depth,
        // The set is the page's own: it answers, but quietly.
        level:
          (piece.level ?? 1) *
          (this.shot?.ring ?? 1) *
          lerp(1, lamp.level, 0.4),
        opacity: opacity * near,
        phase: (i * 0.37) % 1,
        birth,
      });
    });

    this.collectGallery(list, live, forward, opacity);

    const depth = dot(sub(live.centre, director.p), forward);
    const lines = this.programs.line;
    live.lines.forEach((set, i) => {
      if (!set.count || this.without("links")) return;
      list.push({
        // Just behind the figure, and just in front of him.
        depth: depth + (i === 0 ? 0.3 : -0.25) * live.unit,
        draw: () => {
          const { gl } = this;
          lines.select();
          gl.bindVertexArray(set.vao);
          gl.uniform2f(lines.at("uFade"), opacity, 0);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, set.count);
        },
      });
    });
    return true;
  }

  /** The wall of screens that glide past each other behind a station. */
  private collectGallery(
    list: Drawable[],
    live: Live,
    forward: V3,
    opacity: number,
  ) {
    const { director, time } = this;
    if (this.without("gallery")) return;
    const { radius, back, sweep, top, step, rows } = GALLERY;
    // Only the rows the camera can see, however far down it has craned.
    const level = director.p[1] - live.station.at[1];
    const reach =
      (radius + back + FOCAL + director.back) * Math.tan(director.fov / 2) +
      2.4;
    const from = Math.max(0, Math.ceil((top - level - reach) / step));
    const to = Math.floor((top - level + reach) / step);
    for (let r = from; r <= to; r++) {
      const row = rows[r % rows.length];
      const height = top - r * step;
      const gap = (2 * sweep) / (row.screens.length - 1);
      const span = gap * row.screens.length;
      row.screens.forEach((_, i) => {
        // Further down, the same screens in another order.
        const screen =
          row.screens[(i + (r >> 1) * 2 + (r >> 2)) % row.screens.length];
        const texture = this.textures.get(screen.show);
        if (!texture) return;
        // Every page meets the wall at a different point.
        const start = live.station.at[0] * 0.13 + r * 0.17;
        const turned = i * gap + start + (this.still ? 0 : time * row.speed);
        const angle = turned - Math.floor(turned / span) * span - span / 2;
        const age =
          time -
          Math.max(live.born + 0.2 + Math.abs(angle) * 0.8, texture.since);
        if (age < 0 && !this.still) return;
        // A lit screen also comes a little way out of the wall.
        const lamp = this.lamp(screen.show);
        const far = radius - (this.still ? 0 : lamp.light * 3.5);
        const p = add(
          live.station.at,
          rotate(live.q, [
            Math.sin(angle) * far,
            height,
            -back - Math.cos(angle) * far,
          ]),
        );
        const depth = dot(sub(p, director.p), forward);
        const fade =
          opacity *
          (1 - smooth(sweep * 0.82, span / 2, Math.abs(angle))) *
          smooth(2, 6, depth);
        if (depth < 2 || fade < 0.01) return;
        this.add(list, texture, {
          p,
          q: compose(live.q, turn(-angle)),
          w: screen.w,
          bend: 0.32,
          depth,
          level:
            screen.level *
            lamp.level *
            (this.shot?.room ?? 1) *
            lerp(1, LOW, this.textLevel),
          opacity: fade,
          phase: (i * 0.29 + r * 0.5) % 1,
          birth: this.still
            ? [1, 1, 1, 0]
            : [
                out(age / 1),
                clamp((age - 0.3) / 1.4),
                strike((age - 1.2) / 0.4),
                Math.max(Math.exp(-age * 2.4), lamp.light * 0.18),
              ],
        });
      });
    }
  }

  private add(
    list: Drawable[],
    texture: Texture,
    item: {
      p: V3;
      q: Quat;
      w: number;
      part?: Piece["part"];
      bend: number;
      depth: number;
      level: number;
      opacity: number;
      phase: number;
      birth: readonly [number, number, number, number];
    },
  ) {
    const { gl } = this;
    const part = item.part ?? [0, 0, 1, 1];
    const h = (item.w * texture.h * part[3]) / (texture.w * part[2]);
    const px = this.scaleAt(item.depth);
    // Off the sides of the screen (a loose test): nothing to draw.
    const rel = rotate(
      [
        -this.director.q[0],
        -this.director.q[1],
        -this.director.q[2],
        this.director.q[3],
      ],
      sub(item.p, this.director.p),
    );
    const reach = Math.hypot(item.w, h) / 2 + this.blur(item.depth) / px;
    if (
      (Math.abs(rel[0]) - reach) * px > this.raster.w * 0.56 ||
      (Math.abs(rel[1]) - reach) * px > this.raster.h * 0.56
    )
      return;
    const grow = Math.min(
      0.7,
      (this.blur(Math.max(0.6, item.depth - item.w * 0.3)) * 1.1) /
        (Math.min(item.w, h) * px),
    );
    const { screen } = this.programs;
    list.push({
      depth: item.depth,
      draw: () => {
        screen.select();
        gl.bindVertexArray(this.empty);
        gl.bindTexture(gl.TEXTURE_2D, texture.handle);
        gl.uniformMatrix4fv(screen.at("uModel"), false, place(item.p, item.q));
        gl.uniform4f(screen.at("uQuad"), item.w, h, item.bend, grow);
        gl.uniform1f(
          screen.at("uOpen"),
          0.02 + 0.98 * out((item.birth[0] - 0.12) * 1.3),
        );
        gl.uniform4f(screen.at("uPart"), ...part);
        gl.uniform4f(
          screen.at("uSize"),
          texture.w,
          texture.h,
          texture.picture ? 1 : 0,
          0,
        );
        gl.uniform4f(screen.at("uBirth"), ...item.birth);
        gl.uniform4f(
          screen.at("uLook"),
          item.level,
          item.opacity,
          item.phase,
          0,
        );
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 22);
      },
    });
  }

  /**
   * The page's solid thing: the head, or its chrome object. It is painted
   * right away, into a picture of its own; what goes in the list is only the
   * stamp that puts it in its place.
   */
  private collectFigure(
    list: Drawable[],
    live: Live,
    one: Standing,
    vp: Mat4,
    dt: number,
  ) {
    const { director, time, figure, still } = this;
    const { station } = live;
    const { show, at, size, wide } = one.solid;
    if (!figure.has(show) || this.without("head")) return;
    // (A film for phones shows them all.)
    if (wide && this.size.w < 1024 && !(FILM && this.shot?.hold)) return;
    // One that gives way to another is out of its way at once.
    // (In a film that cuts from one to the next on a beat, sooner still.)
    const leaves = this.shot?.age === undefined ? 0.32 : 0.1;
    const left = 1 - smooth(0, leaves, time - one.gone);
    if (left <= 0) return;
    const own = show === "head";
    const pose = own ? HEAD_POSE : figure.poseOf(show);
    const shot = one.gone === NEVER ? this.shot : null;
    const age =
      shot?.age ??
      (still
        ? NEVER
        : (time -
            Math.max(one.born, own ? this.figureSince + 0.05 : LONG_AGO)) *
          one.pace);
    if (age < 0) return;
    const p = add(live.centre, rotate(live.q, scale(at, live.unit)));
    const forward = rotate(director.q, [0, 0, -1]);
    const depth = dot(sub(p, director.p), forward);
    if (depth < 1.4) return;

    // It looks where you point, from where it stands on the screen, turns
    // to you while it is born, and watches the camera leave.
    const w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
    const x = (vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12]) / w;
    const y = (vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13]) / w;
    const alive = still ? 0 : smooth(0, 1, director.breath);
    const [px, py] = this.pointer
      ? [clamp(this.pointer[0] - x, -1.4, 1.4), this.pointer[1] - y]
      : [-0.44, 0];
    const back = (eye: V3) => {
      const [dx, , dz] = rotate(
        [-live.q[0], -live.q[1], -live.q[2], live.q[3]],
        sub(eye, p),
      );
      return Math.atan2(dx, dz);
    };
    const moved = clamp(
      back(director.p) - back(restPose(station).p),
      -1.3,
      1.3,
    );
    const seen = this.scroll * this.unit;
    // A thing has no face to turn to you: it sways more, and answers less.
    const [sway, answer] = own ? [0.05, 0.5] : [0.13, 0.34];
    const yaw =
      pose.yaw +
      (answer * 0.44 + px * answer) * alive +
      Math.sin(time * 0.31) * sway * alive +
      moved * 0.6 +
      seen * 0.05 -
      (1 - smooth(0.5, SCAN + 0.6, age)) * (own ? 0.8 : 1.5);
    const pitch =
      pose.pitch -
      py * 0.16 * alive +
      Math.sin(time * 0.23 + 1) * sway * 0.4 * alive +
      clamp(seen * 0.03, 0, 0.2);
    let { gaze } = one;
    if (shot?.turned) {
      // It turns to you from here, once the shot lets go of it.
      const [aside, down] = shot.turned;
      gaze = {
        ...{ yaw: pose.yaw + aside, vYaw: 0 },
        ...{ pitch: pose.pitch + down, vPitch: 0 },
      };
    } else if (!gaze || still || !dt || age < 0.05)
      gaze = { yaw, vYaw: 0, pitch, vPitch: 0 };
    else {
      const [toYaw, vYaw] = spring(gaze.yaw, gaze.vYaw, yaw, 0.5, dt);
      const [toPitch, vPitch] = spring(gaze.pitch, gaze.vPitch, pitch, 0.5, dt);
      gaze = { yaw: toYaw, vYaw, pitch: toPitch, vPitch };
    }
    one.gaze = gaze;

    const scan = clamp(age / SCAN);
    const print = figure.paint(this.programs, {
      show,
      seat: one.seat,
      vp,
      eye: director.p,
      raster: this.raster,
      p,
      q: live.q,
      unit: (size * live.unit) / (own ? head.TALL : 2),
      pose: turn(gaze.yaw, gaze.pitch),
      sway: shot?.sway ?? [
        (px + 0.44) * 1.6 * alive + Math.sin(time * 0.33) * 0.5 * alive,
        py * 1.2 * alive + Math.sin(time * 0.41 + 1) * 0.35 * alive,
        0,
      ],
      birth: own
        ? [
            scan < 0.5 ? 2 * scan * scan : 1 - 2 * (1 - scan) ** 2,
            shot?.light ?? 1,
            (shot?.signal ?? 1) *
              strike((age - SCAN + 0.2) / 0.5) *
              (still ? 1 : 0.93 + 0.07 * Math.sin(time * 1.7)),
          ]
        : [
            1 - smooth(0.4, JOIN, age),
            shot?.light ?? 1,
            (shot?.signal ?? 1) *
              (still ? 1 : strike((age - JOIN + 0.5) / 0.5)),
          ],
      age: Math.min(age, 1e3),
      open: shot?.open ?? (still ? 0 : smooth(0.5, 7, seen)),
      time: still ? 0 : time,
      now: this.without("hands") ? undefined : (shot?.now ?? Date.now()),
      blur: this.blur(depth),
      most: FILM ? Infinity : 1.2 * size * live.unit * this.scaleAt(FOCAL),
    });
    if (!print) return;
    const opacity =
      (1 - smooth(0.35, 1.4, time - live.gone)) *
      smooth(1.4, 3, depth) *
      left *
      (own ? 1 : smooth(0, 0.3, age));
    // Pointing at a link dims the rest of the room a little.
    const level = 1 - this.hushed * 0.25;
    list.push({
      depth,
      draw: () => {
        this.gl.bindVertexArray(this.empty);
        figure.stamp(this.programs.stamp, print, level, opacity);
      },
    });
  }

  /**
   * Paints a figure once where nobody sees it. The driver finishes a shader
   * only when it is first used, and that must not happen in the middle of a
   * flight.
   */
  private rehearse(show: head.FigureId) {
    if (!this.figure.has(show)) return;
    for (const seat of [0, 1] as const)
      this.figure.paint(this.programs, {
        show,
        seat,
        vp: multiply(
          perspective(FOV, 1, 0.2, 90),
          lookFrom([0, 0, 8], turn(0)),
        ),
        eye: [0, 0, 8],
        raster: { w: 256, h: 256 },
        p: [0, 0, 0],
        q: turn(0),
        unit: 1,
        pose: turn(0),
        sway: [0, 0, 0],
        birth: [1, 1, 1],
        blur: 0,
        most: 256,
      });
  }

  /** The objects of the other pages, one at a time, between frames. */
  private forgeRest([show, ...rest] = FORGED.slice()) {
    if (!show) return;
    setTimeout(() => {
      if (this.running) this.rehearse(show);
      this.forgeRest(rest);
    }, 120);
  }

  /* --- Measuring --------------------------------------------------------- */

  private readTimer() {
    const { gl, timer, stats } = this;
    if (!timer) return;
    const disjoint = gl.getParameter(timer.ext.GPU_DISJOINT_EXT);
    while (
      timer.open.length &&
      gl.getQueryParameter(timer.open[0], gl.QUERY_RESULT_AVAILABLE)
    ) {
      const query = timer.open.shift()!;
      if (!disjoint) {
        stats.gpu += gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6;
        stats.samples += 1;
      }
      gl.deleteQuery(query);
    }
  }

  private report(screens: number) {
    const { stats } = this;
    if (!this.timer) return;
    stats.frames += 1;
    stats.screens = screens;
    const now = performance.now();
    if (!stats.since) stats.since = now;
    if (now - stats.since < 1000) return;
    this.reply({
      type: "stats",
      fps: (stats.frames * 1000) / (now - stats.since),
      gpu: stats.samples ? stats.gpu / stats.samples : 0,
      screens,
      scale: this.quality,
    });
    this.stats = { frames: 0, since: now, gpu: 0, samples: 0, screens };
  }
}
