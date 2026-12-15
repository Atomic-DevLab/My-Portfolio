"use client";

import dynamic from "next/dynamic";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { CornerBrackets } from "@/components/frames/CornerBrackets";
import { cn } from "@/lib/cn";
import { station } from "@/lib/choreography";
import { useElementSize } from "@/lib/hooks/useElementSize";
import { useReducedMotionPreference } from "@/lib/motion-preference";
import { markBox, TALOS_SHARDS, VERTEX_COUNT } from "./mark";
import type { StationPointer, StationReadout } from "./station";

const StationScene = dynamic(() => import("./StationScene"), { ssr: false });

/* WebGL2 is checked once per page load, on the client only. */
let webgl: boolean | null = null;
function hasWebgl() {
  if (webgl === null) {
    try {
      const context = document.createElement("canvas").getContext("webgl2");
      webgl = context !== null;
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
}
const subscribeNothing = () => () => {};

/**
 * The Station Point's viewport (D35): the canvas, its still, and the HTML
 * over them. It is in one of three states:
 *   pending  the server's HTML, before the client decides: the still is
 *            in the page, but hidden from the first paint whenever the
 *            intro script has run (JavaScript is on), so it never flashes
 *   live     the 3D: it loads once the intro and any scene cut have
 *            ended (and the page birth's tail), then constructs the mark
 *   still    the poster: reduced motion, or no WebGL2
 * Target brackets close on the mark when its shards line up; the
 * readouts are real (the shard count, the camera's angle off the station
 * point, the vertex count). Pointer movement lets the camera look a few
 * degrees off. Decorative: hidden from screen readers.
 */
export function StationViewport({ poster }: { poster: ReactNode }) {
  const reduced = useReducedMotionPreference();
  const canDraw = useSyncExternalStore(subscribeNothing, hasWebgl, () => null);
  const mode =
    canDraw === null ? "pending" : reduced || !canDraw ? "still" : "live";

  const [ref, size] = useElementSize<HTMLDivElement>();
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [locked, setLocked] = useState(false);
  const angleRef = useRef<HTMLSpanElement>(null);
  const pointer = useRef<StationPointer>({
    x: 0,
    y: 0,
    active: false,
    paused: false,
  });
  const wake = useRef<(() => void) | null>(null);

  // Start only when nothing else moves: no intro, no scene cut, then the
  // tail of the page birth. Hold still while a cut runs.
  useEffect(() => {
    if (mode !== "live") return;
    const root = document.documentElement;
    const cut = document.querySelector<HTMLElement>(".cut");
    let timer = 0;
    const update = () => {
      const cutting = Boolean(cut?.dataset.cut);
      pointer.current.paused = cutting;
      if (!cutting) wake.current?.();
      window.clearTimeout(timer);
      if (!cutting && root.dataset.intro === undefined) {
        timer = window.setTimeout(() => setMounted(true), station.mount);
      }
    };
    const observer = new MutationObserver(update);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-intro"],
    });
    if (cut) {
      observer.observe(cut, {
        attributes: true,
        attributeFilter: ["data-cut"],
      });
    }
    update();
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [mode]);

  const readout = useMemo<StationReadout>(
    () => ({
      angle: (degrees) => {
        if (angleRef.current)
          angleRef.current.textContent = `${degrees.toFixed(1).padStart(4, "0")}°`;
      },
      locked: setLocked,
      ready: () => setReady(true),
    }),
    [],
  );

  const box =
    size?.width && size.height ? markBox(size.width, size.height) : null;
  const shown = mode === "still" || ready;
  const isLocked = mode === "still" || locked;

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    pointer.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.current.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    pointer.current.active = true;
    if (!pointer.current.paused) wake.current?.();
  };
  const leave = () => {
    pointer.current.active = false;
    if (!pointer.current.paused) wake.current?.();
  };

  return (
    <div
      ref={ref}
      aria-hidden="true"
      onPointerMove={mode === "live" ? move : undefined}
      onPointerLeave={mode === "live" ? leave : undefined}
      className="absolute inset-0 touch-pan-y"
    >
      <div
        className={cn(
          "absolute inset-0",
          mode === "pending" &&
            "[:root[data-boot]_&]:invisible [:root[data-intro]_&]:invisible",
          mode === "live" && "invisible",
        )}
      >
        {poster}
      </div>

      {mode === "live" && mounted && (
        <StationScene pointer={pointer} readout={readout} wakeRef={wake} />
      )}

      {box && (
        <span
          className={cn(
            "absolute top-1/2 left-1/2 transition-[opacity,scale] duration-(--duration-panel) ease-out-expo",
            isLocked
              ? "scale-100 text-bone opacity-100"
              : "scale-[1.08] text-steel opacity-40",
            !shown && "opacity-0",
          )}
          style={{
            width: box.width + 24,
            height: box.height + 24,
            translate: "-50% -50%",
          }}
        >
          <CornerBrackets size={12} />
        </span>
      )}

      <p className="absolute top-3 left-4 type-micro text-steel">
        [ Subject // Project Talos ]
      </p>
      <p className="absolute top-3 right-4 type-micro text-steel max-sm:hidden">
        {String(TALOS_SHARDS.length).padStart(2, "0")} shards
      </p>
      <p className="absolute bottom-3 left-4 flex items-center gap-2 type-micro">
        <span className="text-steel">Station</span>
        {isLocked ? (
          <span className="text-bone">:: Locked</span>
        ) : (
          <span ref={angleRef} className="text-bone tabular-nums">
            {ready ? "" : "--.-°"}
          </span>
        )}
      </p>
      <p className="absolute right-4 bottom-3 type-micro text-steel tabular-nums max-sm:hidden">
        {VERTEX_COUNT} vertices
      </p>
    </div>
  );
}
