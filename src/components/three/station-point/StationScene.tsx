"use client";

import { useEffect, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { STATION_DISTANCE } from "./anamorph";
import {
  createStation,
  type StationPointer,
  type StationReadout,
} from "./station";

export type { StationPointer, StationReadout } from "./station";

type Props = {
  pointer: RefObject<StationPointer>;
  readout: StationReadout;
  wakeRef: RefObject<(() => void) | null>;
};

function Sculpture({ pointer, readout, wakeRef }: Props) {
  const [station] = useState(createStation);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => () => station.dispose(), [station]);

  useEffect(() => {
    wakeRef.current = invalidate;
    return () => {
      wakeRef.current = null;
    };
  }, [invalidate, wakeRef]);

  useFrame((state, delta) =>
    station.step(state, delta, pointer.current, readout),
  );

  const { model, materials } = station;
  return (
    <group>
      <mesh geometry={model.sides} material={materials.sides} />
      <mesh geometry={model.fronts} material={materials.fronts} />
      <lineSegments geometry={model.edges} material={materials.edges} />
      <lineSegments geometry={model.rays} material={materials.rays} />
    </group>
  );
}

/**
 * The Station Point's canvas (D35). WebGL2, no post-processing, no tone
 * mapping (the token colours stay exact), the device's own pixel ratio
 * (line art blurs if it is capped), and frames drawn only on demand: it
 * draws while the camera moves and stops once the mark has locked.
 * Loaded on demand (StationViewport), so three.js is never in the page's
 * first download.
 */
export default function StationScene(props: Props) {
  const [dpr] = useState(() =>
    typeof window === "undefined" ? 1 : window.devicePixelRatio,
  );
  return (
    <Canvas
      frameloop="demand"
      flat
      dpr={dpr}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, STATION_DISTANCE], fov: 20 }}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden="true"
    >
      <Sculpture {...props} />
    </Canvas>
  );
}
