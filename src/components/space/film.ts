import {
  add,
  clamp,
  compose,
  lerp,
  rotate,
  scale,
  slerp,
  turn,
  IDENTITY,
  type Quat,
  type V3,
} from "./math";
import type { Extra } from "./extras";
import { FOCAL, FOV, HALF } from "./world";

/*
  The film's camera (scripts/film, D43). A film may look at a page's object
  from anywhere, light it and take it apart, on the beat. It says how, for
  every picture, in one global object, the shot.

  Only a film build has any of this: FILM=1 npm run build. In every other
  build FILM is false when the bundler reads it, and it leaves this code out:
  the live site only keeps a few checks for a shot that is never there. The
  bundler sees that only in the file that says so, which is why engine.ts and
  stage.ts each read FILM themselves.
*/
const FILM = process.env.FILM === "1";

/** Everything a shot can say. What it leaves out stays the page's. */
export type Shot = {
  /** Whose camera it is: the page's (0), the film's (1), or between them. */
  hold: number;
  /** How much is in the picture, bottom to top, in heights of the object. */
  view?: number;
  /** The lens: its angle in degrees. Narrow is flat and far, wide is near. */
  lens?: number;
  /** How far the camera has gone round the object, in radians. */
  yaw?: number;
  pitch?: number;
  roll?: number;
  /** Where the object stands in the picture, -1 to 1 each way. */
  shift?: readonly [number, number];
  /** What the camera looks at and goes round: this far from the middle of
   *  the object, in its heights. */
  aim?: V3;
  /** What is sharp: at the object (0), nearer (-) or further (+), units. */
  focus?: number;
  /** How much faster than usual things go out of focus: behind what is
   *  sharp, and in front of it. */
  blur?: number;
  near?: number;
  /** How far the dark behind the page's words is lifted (0 to 1). */
  clear?: number;
  /** How bright the room is, the ring around the object, and the light in
   *  the air behind it. */
  room?: number;
  ring?: number;
  air?: number;
  /** An empty stage: nothing of the page's own room, and, if it says how
   *  bright (1 is white), no dark either. */
  bare?: boolean;
  paper?: number;
  /** What the film puts there itself (extras.ts), and whether the page's
   *  object makes way for it. */
  cast?: readonly Extra[];
  gone?: boolean;

  /* The object: seconds since it began to form, how far it has come apart,
     its light and its own red light, which way it is turned from the way it
     stands, where the front lamps are, and the time a clock tells. */
  age?: number;
  open?: number;
  light?: number;
  signal?: number;
  turned?: readonly [number, number];
  sway?: V3;
  now?: number;
};

export const shotNow = (): Shot | null =>
  FILM ? ((globalThis as { spaceShot?: Shot | null }).spaceShot ?? null) : null;

type Pose = { p: V3; q: Quat; fov: number; focus: number };
type View = Required<
  Pick<Shot, "view" | "lens" | "yaw" | "pitch" | "roll" | "shift">
>;

/** The camera that sees an object `tall` units high this way. */
function look(at: V3, q: Quat, tall: number, aspect: number, view: View) {
  const fov = (view.lens * Math.PI) / 180;
  const half = (view.view * tall) / 2;
  const far = half / Math.tan(fov / 2);
  const own = compose(q, turn(view.yaw, view.pitch, view.roll));
  const p = add(
    at,
    rotate(own, [-view.shift[0] * half * aspect, -view.shift[1] * half, far]),
  );
  return { p, q: own, fov, focus: far };
}

/**
 * Where the camera is for a shot: `page` is where the page's own camera is,
 * `at` the object, `side` and `up` how far it stands from the middle of the
 * page's picture, in units.
 */
export function filmPose(
  shot: Shot,
  page: Pose,
  object: { at: V3; q: Quat; tall: number; side: number; up: number },
  aspect: number,
): Pose {
  const { q, tall } = object;
  const hold = clamp(shot.hold);
  const at = add(
    object.at,
    rotate(q, scale(shot.aim ?? [0, 0, 0], tall * hold)),
  );
  const rest: View = {
    view: (2 * HALF) / tall,
    lens: (FOV * 180) / Math.PI,
    yaw: 0,
    pitch: 0,
    roll: 0,
    shift: [object.side / (HALF * aspect), object.up / HALF],
  };
  const want: View = { ...rest, shift: [0, 0], ...shot };
  const between = (a: number, b: number) => lerp(a, b, hold);
  const mixed = look(at, q, tall, aspect, {
    // A zoom is even when it grows by the same share, not the same amount.
    view: rest.view * (want.view / rest.view) ** hold,
    lens: between(rest.lens, want.lens),
    yaw: between(0, want.yaw),
    pitch: between(0, want.pitch),
    roll: between(0, want.roll),
    shift: [
      between(rest.shift[0], want.shift[0]),
      between(rest.shift[1], want.shift[1]),
    ],
  });
  // What the page's camera does on its own (it breathes, it flies) fades out.
  const still = look(at, q, tall, aspect, rest);
  const away = 1 - hold;
  const own = compose(page.q, [
    -still.q[0],
    -still.q[1],
    -still.q[2],
    still.q[3],
  ]);
  return {
    p: add(mixed.p, [
      (page.p[0] - still.p[0]) * away,
      (page.p[1] - still.p[1]) * away,
      (page.p[2] - still.p[2]) * away,
    ]),
    q: compose(slerp(IDENTITY, own, away), mixed.q),
    fov: mixed.fov + (page.fov - still.fov) * away,
    focus: mixed.focus + (page.focus - FOCAL) * away + (shot.focus ?? 0) * hold,
  };
}
