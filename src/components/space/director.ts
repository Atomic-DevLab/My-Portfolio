import {
  add,
  bezier,
  clamp,
  compose,
  facing,
  length,
  lerp,
  rotate,
  scale,
  slerp,
  smooth,
  spring,
  sub,
  turn,
  type Quat,
  type V3,
} from "./math";
import { FOCAL, FOV, restPose, type Station } from "./world";

/*
  The camera. It is always somewhere: at rest it breathes and leans with
  the pointer, on a scroll it cranes down the page, and when a page opens it
  flies to that page's station.

  A flight is one curve (a Hermite spline): it leaves the way the camera
  looks, through the screens in front of it, and arrives the way the next
  station faces. A new flight can start at any moment from wherever the
  camera is, at the speed it has, so changing your mind never cuts.
*/

const HEAVY = bezier(0.56, 0, 0.22, 1);
/** How soon after the start a flight counts as moving, in seconds. */
const TAKE_OFF = 0.12;

/** For a flight that starts while already moving: no slow start. */
const CARRY = bezier(0.3, 0.42, 0.16, 1);
/** From a standstill, how long the camera takes to come alive, in seconds. */
const WAKING = 3.5;
/** How far the camera steps back while the menu is open, in world units. */
const BACK = 6.5;
/** Where the camera waits during the intro, seen from the station. */
const FAR: V3 = [-4.4, 2.6, 25];

type Flight = {
  /** Creeping along the path's start, until `release`. */
  held: boolean;
  /** How far along the path it was when its clock started (0 to 1), and
   *  how fast it was creeping: paths a second. */
  done: number;
  creep: number;
  start: number;
  seconds: number;
  from: V3;
  to: V3;
  leave: V3;
  arrive: V3;
  turnFrom: Quat;
  turnTo: Quat;
  ease: (t: number) => number;
};

/** How far along its path a flight is, 0 to 1. */
const progress = (flight: Flight, time: number) => {
  const { done, creep, seconds, ease } = flight;
  const age = time - flight.start;
  if (flight.held) return creep * age;
  const t = clamp(age / seconds);
  // The creep fades out while the flight takes over: the speed never jumps.
  return clamp(
    done + (1 - done) * ease(t) + creep * seconds * t * (1 - t) ** 2,
  );
};

const curve = ({ from, to, leave, arrive }: Flight, t: number): V3 => {
  const t2 = t * t;
  const t3 = t2 * t;
  const a = 2 * t3 - 3 * t2 + 1;
  const b = t3 - 2 * t2 + t;
  const c = -2 * t3 + 3 * t2;
  const d = t3 - t2;
  return [0, 1, 2].map(
    (i) => a * from[i] + b * leave[i] + c * to[i] + d * arrive[i],
  ) as unknown as V3;
};

export type CameraInput = {
  /** The pointer, -1 to 1 from the middle of the screen, y up. */
  pointer: readonly [number, number];
  /** How far the page is scrolled, in world units. */
  scroll: number;
  /** Stepped back from the page's set, behind the open menu. */
  back: boolean;
  /** Reduced motion: the camera only ever stands still. */
  still: boolean;
};

export class Director {
  /** What the engine draws from. */
  p: V3 = [0, 0, FOCAL + 6];
  q: Quat = turn(0);
  fov = FOV;
  focus = FOCAL;
  /** 0 at rest, 1 at full speed. */
  pace = 0;
  /** 0 at rest, and 1 from just after take-off until the pace is up. */
  leaving = 0;
  /** 1 while it waits behind the intro's box, fading out as it leaves. */
  adrift = 0;
  /** How much of the flight's time has passed; 1 at rest. */
  landed = 1;
  /** How alive things are at rest: 0 (or less) at a standstill, 1 a while
   *  later. */
  breath = 1;
  /** How far it has stepped back, in world units. */
  back = 0;

  private base: { p: V3; q: Quat } = { p: this.p, q: this.q };
  private flight: Flight | null = null;
  private heading: V3 = [0, 0, -1];
  private lean = 0;
  private leanSpeed = 0;
  private pointer = { x: 0, vx: 0, y: 0, vy: 0 };
  private crane = 0;
  private craneSpeed = 0;
  private backSpeed = 0;

  /**
   * Waits far behind a station and a little to its side, creeping forward,
   * until `release` lets it fly the rest of the way.
   */
  hold(station: Station, time: number) {
    const rest = restPose(station);
    const from = add(rest.p, rotate(rest.q, FAR));
    const ahead = scale(rotate(rest.q, [0, 0, -1]), length(FAR) * 0.95);
    this.base = { p: from, q: rest.q };
    this.adrift = 1;
    this.landed = 0;
    this.flight = {
      held: true,
      done: 0,
      creep: 0.02,
      start: time,
      seconds: 1,
      from,
      to: rest.p,
      leave: ahead,
      arrive: ahead,
      turnFrom: rest.q,
      turnTo: rest.q,
      ease: HEAVY,
    };
  }

  release(time: number, seconds: number) {
    const { flight } = this;
    if (!flight?.held) return;
    flight.done = progress(flight, time);
    flight.held = false;
    flight.start = time;
    flight.seconds = seconds;
  }

  get held() {
    return this.flight?.held ?? false;
  }

  /** Puts the camera at rest at a station, with no flight, holding its
   *  breath: the first picture is exactly the page's still. */
  cut(station: Station) {
    this.base = restPose(station);
    this.flight = null;
    this.breath = 0;
    this.crane = 0;
    this.craneSpeed = 0;
    this.pace = 0;
    this.leaving = 0;
    this.adrift = 0;
    this.landed = 1;
  }

  /** Stands perfectly still for some seconds before it comes alive. */
  freeze(seconds: number) {
    this.breath = -seconds / WAKING;
  }

  fly(station: Station, time: number, seconds: number) {
    const rest = restPose(station);
    // The scroll becomes part of where the camera is; the next page is at
    // its top.
    const from = add(this.base.p, [0, -this.crane, 0]);
    this.crane = 0;
    this.craneSpeed = 0;
    const far = length(sub(rest.p, from));
    const moving = this.flight !== null && this.pace > 0.15;
    const ahead = moving ? this.heading : rotate(this.base.q, [0, 0, -1]);
    this.flight = {
      held: false,
      done: 0,
      creep: 0,
      start: time,
      seconds,
      from,
      to: rest.p,
      leave: scale(ahead, far * (moving ? 0.9 : 1.15)),
      arrive: scale(rotate(rest.q, [0, 0, -1]), far * 0.95),
      turnFrom: this.base.q,
      turnTo: rest.q,
      ease: moving ? CARRY : HEAVY,
    };
  }

  get flying() {
    return this.flight !== null;
  }

  /** A point on the current flight's path (0 to 1), and its direction. */
  along(e: number): { p: V3; dir: V3 } | null {
    const { flight } = this;
    if (!flight) return null;
    const step = sub(curve(flight, e + 0.01), curve(flight, e - 0.01));
    const l = length(step);
    return {
      p: curve(flight, e),
      dir: l > 1e-5 ? scale(step, 1 / l) : this.heading,
    };
  }

  /** True while anything but the slow breathing moves the camera. */
  get busy() {
    const { vx, vy } = this.pointer;
    return (
      this.flying ||
      Math.abs(this.craneSpeed) > 0.02 ||
      Math.abs(this.backSpeed) > 0.02 ||
      Math.abs(vx) + Math.abs(vy) > 0.01
    );
  }

  update(time: number, dt: number, input: CameraInput) {
    const { flight } = this;
    let wide = 0;
    this.leaving = 0;
    if (flight) {
      const t = flight.held ? 0 : clamp((time - flight.start) / flight.seconds);
      const e = progress(flight, time);
      this.landed = t;
      if (!flight.held && t < 0.5)
        this.leaving = smooth(0, TAKE_OFF, time - flight.start);
      const step = 0.002;
      const p = curve(flight, e);
      const next = curve(flight, Math.min(1, e + step));
      const last = curve(flight, Math.max(0, e - step));
      const along = sub(next, last);
      const l = length(along);
      const heading = l > 1e-5 ? scale(along, 1 / l) : this.heading;
      // Mostly look where you are going; end facing the station.
      const away = Math.sin(Math.PI * clamp(e)) ** 1.2;
      const q = slerp(
        slerp(flight.turnFrom, flight.turnTo, smooth(0.05, 0.92, e)),
        facing(heading),
        away * 0.62,
      );
      // How sharply it turns, for the bank.
      const bend = heading[0] * this.heading[2] - heading[2] * this.heading[0];
      [this.lean, this.leanSpeed] = spring(
        this.lean,
        this.leanSpeed,
        clamp((bend / Math.max(dt, 0.004)) * 0.2, -0.3, 0.3),
        0.35,
        dt,
      );
      this.heading = heading;
      this.base = { p, q };
      this.pace = Math.sin(Math.PI * clamp(e)) ** 0.8;
      wide = this.pace;
      if (t >= 1) {
        this.base = { p: flight.to, q: flight.turnTo };
        this.flight = null;
        this.landed = 1;
      }
    } else {
      [this.lean, this.leanSpeed] = spring(
        this.lean,
        this.leanSpeed,
        0,
        0.4,
        dt,
      );
      this.pace *= Math.exp(-dt * 6);
      this.heading = rotate(this.base.q, [0, 0, -1]);
    }

    if (!this.held) this.adrift *= Math.exp(-dt * 2.4);

    [this.crane, this.craneSpeed] = spring(
      this.crane,
      this.craneSpeed,
      input.scroll,
      0.09,
      dt,
    );

    [this.back, this.backSpeed] = spring(
      this.back,
      this.backSpeed,
      input.back && !input.still ? BACK : 0,
      0.42,
      dt,
    );

    // The hand that holds the camera: slow, uneven, never still.
    this.breath = Math.min(1, this.breath + dt / WAKING);
    const alive = input.still ? 0 : smooth(0, 1, this.breath);
    const calm = alive * (1 - wide * 0.7);
    const pointer = this.pointer;
    [pointer.x, pointer.vx] = spring(
      pointer.x,
      pointer.vx,
      input.still ? 0 : input.pointer[0],
      0.55,
      dt,
    );
    [pointer.y, pointer.vy] = spring(
      pointer.y,
      pointer.vy,
      input.still ? 0 : input.pointer[1],
      0.55,
      dt,
    );
    const x =
      (0.34 * Math.sin(time * 0.26) + 0.12 * Math.sin(time * 0.63 + 1.3)) *
        calm +
      pointer.x * 0.72 * alive;
    const y =
      (0.14 * Math.sin(time * 0.31 + 0.7) + 0.05 * Math.sin(time * 0.77)) *
        calm +
      pointer.y * 0.36 * alive;
    const z = 0.18 * Math.sin(time * 0.19 + 2.1) * calm + this.back;
    // Moving sideways while still looking at the same spot: what is near
    // slides one way, what is far slides the other.
    const q = compose(
      this.base.q,
      turn((x / FOCAL) * 0.92, (-y / FOCAL) * 0.92, this.lean),
    );
    this.p = add(
      add(this.base.p, [0, -this.crane, 0]),
      rotate(this.base.q, [x, y, z]),
    );
    this.q = q;
    this.fov = FOV * (1 + 0.24 * wide);
    // Behind the intro's box the lens is on the box: the space is soft, and
    // pulls into focus as the camera leaves.
    this.focus = lerp(
      lerp(FOCAL + z, 15, smooth(0.1, 0.8, wide)),
      5.5,
      this.adrift,
    );
  }
}
