import {
  Color,
  DoubleSide,
  LineBasicMaterial,
  MeshBasicMaterial,
  ShaderMaterial,
  type Camera,
  type PerspectiveCamera,
} from "three";
import { station as timing } from "@/lib/choreography";
import { buildAnamorph, STATION_DISTANCE } from "./anamorph";
import { FRAME_SHARDS, markBox, SIGNAL_SHARD, TALOS_SHARDS } from "./mark";

/*
  The Station Point's moving parts, outside React: the camera rig, the
  sequence (it starts locked, as its still shows it, opens into depth and
  locks again), the lock and the readouts. React
  mounts it and calls `step` on every frame it draws; three.js objects
  are mutated here, which is the normal way to drive them.
*/

/** Where the camera slips to as the mark opens, how far the pointer may
 * look, in radians, and the lock's tolerance in degrees. */
const RIG = {
  startYaw: -0.64,
  startPitch: 0.27,
  lookYaw: 0.34,
  lookPitch: 0.18,
  lockAngle: 0.15,
} as const;

const seconds = (ms: number) => ms / 1000;

export type StationPointer = {
  x: number;
  y: number;
  active: boolean;
  /** A scene cut is running: hold still, draw nothing. */
  paused: boolean;
};

export type StationReadout = {
  /** The camera's real angle off the station point, in degrees. */
  angle: (degrees: number) => void;
  locked: (locked: boolean) => void;
  /** The canvas has drawn its first frame. */
  ready: () => void;
};

type FrameState = {
  camera: Camera;
  size: { width: number; height: number };
  invalidate: () => void;
};

const FRONT_VERTEX = /* glsl */ `
  attribute float aOrder;
  attribute float aSignal;
  varying float vOrder;
  varying float vSignal;
  void main() {
    vOrder = aOrder;
    vSignal = aSignal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRONT_FRAGMENT = /* glsl */ `
  uniform float uFill;
  uniform float uSignal;
  uniform vec3 uBone;
  uniform vec3 uSignalColor;
  varying float vOrder;
  varying float vSignal;
  void main() {
    // Each shard fills in its turn round the sweep.
    float alpha = clamp((uFill * 1.5 - vOrder) / 0.5, 0.0, 1.0);
    vec3 colour = mix(uBone, uSignalColor, vSignal * uSignal);
    gl_FragColor = vec4(colour, alpha);
    #include <colorspace_fragment>
  }
`;

/** A critically damped spring: no overshoot, a long soft settle. */
function spring(
  value: number,
  velocity: number,
  target: number,
  omega: number,
  dt: number,
) {
  const acceleration = -omega * omega * (value - target) - 2 * omega * velocity;
  const v = velocity + acceleration * dt;
  return [value + v * dt, v] as const;
}

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

export function createStation() {
  const model = buildAnamorph(TALOS_SHARDS, {
    signal: SIGNAL_SHARD,
    frame: FRAME_SHARDS,
  });
  const materials = {
    fronts: new ShaderMaterial({
      vertexShader: FRONT_VERTEX,
      fragmentShader: FRONT_FRAGMENT,
      uniforms: {
        uFill: { value: 1 },
        uSignal: { value: 1 },
        uBone: { value: new Color("#ecebe7") },
        uSignalColor: { value: new Color("#e5322d") },
      },
      transparent: true,
      side: DoubleSide,
    }),
    sides: new MeshBasicMaterial({
      vertexColors: true,
      side: DoubleSide,
      transparent: true,
      opacity: 1,
    }),
    edges: new LineBasicMaterial({ vertexColors: true }),
    rays: new LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
    }),
  };

  const rig = {
    yaw: 0,
    pitch: 0,
    vYaw: 0,
    vPitch: 0,
    started: false,
    time: 0,
    locked: true,
    lastAngle: -1,
    width: 0,
    height: 0,
  };

  /** Fit the mark at the station point, as the poster does. */
  function frame(camera: PerspectiveCamera, width: number, height: number) {
    const { halfHeight } = markBox(width, Math.max(1, height));
    // The canvas's own shape: without it the mark stretches to fit.
    camera.aspect = width / Math.max(1, height);
    camera.fov = (2 * Math.atan(halfHeight / STATION_DISTANCE) * 180) / Math.PI;
    camera.near = 0.1;
    camera.far = 40;
    camera.updateProjectionMatrix();
  }

  function step(
    state: FrameState,
    delta: number,
    pointer: StationPointer,
    readout: StationReadout,
  ) {
    const camera = state.camera as PerspectiveCamera;
    if (state.size.width !== rig.width || state.size.height !== rig.height) {
      rig.width = state.size.width;
      rig.height = state.size.height;
      frame(camera, rig.width, rig.height);
    }

    // During a scene cut, hold still: nothing asks for another frame.
    // The sequence keeps its own clock, which only advances on frames it
    // draws, so it resumes exactly where it was.
    if (pointer.paused) return;

    const dt = Math.min(delta, 1 / 30);
    if (!rig.started) {
      rig.started = true;
      readout.ready();
    } else {
      rig.time += dt;
    }
    const t = rig.time;

    // It starts as the still shows it, locked. Then the camera slips off
    // the station point (the mark opens into depth), comes back and locks
    // again. After that, a few degrees off it under the pointer.
    const openStart = seconds(timing.open.start);
    const openEnd = openStart + seconds(timing.open.duration);
    const opening = t >= openStart && t < openEnd;
    const arrived = t > seconds(timing.settle);
    const looking = arrived && pointer.active;
    const targetYaw = opening
      ? RIG.startYaw
      : looking
        ? pointer.x * RIG.lookYaw
        : 0;
    const targetPitch = opening
      ? RIG.startPitch
      : looking
        ? -pointer.y * RIG.lookPitch
        : 0;
    const omega = opening
      ? timing.openOmega
      : arrived
        ? timing.lookOmega
        : timing.settleOmega;
    [rig.yaw, rig.vYaw] = spring(rig.yaw, rig.vYaw, targetYaw, omega, dt);
    [rig.pitch, rig.vPitch] = spring(
      rig.pitch,
      rig.vPitch,
      targetPitch,
      omega,
      dt,
    );

    const D = STATION_DISTANCE;
    camera.position.set(
      D * Math.sin(rig.yaw) * Math.cos(rig.pitch),
      D * Math.sin(rig.pitch),
      D * Math.cos(rig.yaw) * Math.cos(rig.pitch),
    );
    camera.lookAt(0, 0, 0);

    // As it opens, the faces power down to their hairlines (the sweep in
    // reverse); on the way back they fill again in the sweep.
    const fillStart = seconds(timing.fill.start);
    const fill =
      t < fillStart
        ? 1 - smooth((t - openStart) / seconds(timing.unfill))
        : smooth((t - fillStart) / seconds(timing.fill.duration));
    materials.sides.opacity = fill;
    materials.fronts.uniforms.uFill.value = fill;

    const angle =
      (Math.acos(Math.min(1, Math.cos(rig.yaw) * Math.cos(rig.pitch))) * 180) /
      Math.PI;
    // The projection lines show only while the mark is out of line.
    materials.rays.opacity = Math.min(1, angle / 6) * 0.9;

    const still = Math.abs(rig.vYaw) + Math.abs(rig.vPitch) < 0.002;
    const locked = angle < RIG.lockAngle && (still || arrived);
    if (locked !== rig.locked) {
      rig.locked = locked;
      readout.locked(locked);
    }
    materials.fronts.uniforms.uSignal.value = locked ? 1 : 0;

    const rounded = Math.round(angle * 10) / 10;
    if (rounded !== rig.lastAngle) {
      rig.lastAngle = rounded;
      readout.angle(rounded);
    }

    const constructing =
      t < seconds(timing.fill.start + timing.fill.duration) + 0.1 ||
      t < openEnd;
    const moving =
      !still ||
      Math.abs(rig.yaw - targetYaw) > 1e-4 ||
      Math.abs(rig.pitch - targetPitch) > 1e-4;
    if (constructing || moving) state.invalidate();
  }

  function dispose() {
    for (const material of Object.values(materials)) material.dispose();
    for (const geometry of Object.values(model)) geometry.dispose();
  }

  return { model, materials, step, dispose };
}

export type Station = ReturnType<typeof createStation>;
