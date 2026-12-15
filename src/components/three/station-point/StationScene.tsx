"use client";

import { useEffect, useRef, type RefObject } from "react";
import {
  LineSegments,
  Mesh,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";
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

/**
 * The Station Point's canvas (D35, D36). Plain three.js with only the
 * parts this scene uses: about half the download of React Three Fiber,
 * which pulls in all of three (D36). WebGL2, no post-processing, no tone
 * mapping (the token colours stay exact), the device's own pixel ratio
 * (line art blurs if it is capped), and frames drawn only on demand: it
 * draws while the camera moves and stops once the mark has locked.
 * Loaded on demand (StationViewport), never in the page's first download.
 */
export default function StationScene({ pointer, readout, wakeRef }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element) return;

    const renderer = new WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(window.devicePixelRatio);
    const canvas = renderer.domElement;
    canvas.style.position = "absolute";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    element.appendChild(canvas);

    const camera = new PerspectiveCamera(20, 1, 0.1, 40);
    camera.position.set(0, 0, STATION_DISTANCE);
    const station = createStation();
    const { model, materials } = station;
    const scene = new Scene();
    scene.add(
      new Mesh(model.sides, materials.sides),
      new Mesh(model.fronts, materials.fronts),
      new LineSegments(model.edges, materials.edges),
      new LineSegments(model.rays, materials.rays),
    );

    const size = { width: 0, height: 0 };
    let frame = 0;
    let last = 0;
    const invalidate = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const draw = (now: number) => {
      frame = 0;
      const delta = last ? (now - last) / 1000 : 0;
      last = now;
      station.step(
        { camera, size, invalidate },
        delta,
        pointer.current,
        readout,
      );
      renderer.render(scene, camera);
    };

    const observer = new ResizeObserver(([entry]) => {
      size.width = entry.contentRect.width;
      size.height = entry.contentRect.height;
      if (!size.width || !size.height) return;
      renderer.setSize(size.width, size.height, false);
      invalidate();
    });
    observer.observe(element);
    wakeRef.current = invalidate;

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      wakeRef.current = null;
      station.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [pointer, readout, wakeRef]);

  return <div ref={host} aria-hidden="true" className="absolute inset-0" />;
}
