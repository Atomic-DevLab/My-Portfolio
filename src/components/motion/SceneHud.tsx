"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import { Barcode, DotMatrix } from "@/components/frames/Marks";
import { cutPath, serverCutPath, subscribeCut } from "@/lib/cut-store";
import { cutTargetFor, type CutTarget } from "@/lib/cut-targets";
import { Scaffold } from "./Scaffold";
import { SliceText } from "./SliceText";

/** A place in the box's cascade (boot.css). */
const at = (index: number) => ({ "--bi": index }) as CSSProperties;

/**
 * The scene cut's overlay (D31, D37). At the click a hairline, the seam,
 * sweeps down over the old page to the centre, and the destination's box
 * unfolds from it, its brackets lock on, guide lines reach the side spaces
 * and its data resolves (full); or the destination's tag flicks on the
 * seam (short). Behind it the camera flies. It holds while the new page
 * loads. Then the box folds, the seam leaves, and the new page is born
 * (boot.css).
 *
 * It renders the destination only. When it plays is its own data-cut and
 * data-cut-state (cover, reveal), set by src/lib/cut-store.ts. Every
 * moving part is CSS (boot.css), timed by src/lib/choreography.ts. It
 * lives in the root layout, so it plays on while the pages change.
 *
 * Decoration: hidden from screen readers. While a cut runs it takes the
 * pointer, so a click skips the cut instead of landing on the hidden old
 * page. Everything it says is real: the destination's number, title,
 * facts, route and place.
 */
export function SceneHud({ targets }: { targets: Record<string, CutTarget> }) {
  const path = useSyncExternalStore(subscribeCut, cutPath, serverCutPath);
  const target = cutTargetFor(path, targets);

  return (
    <div className="cut" aria-hidden="true">
      <span className="cut-seam" />

      <Scaffold />

      <div className="cut-stage">
        <div className="boot-panel">
          <div className="boot-box">
            <span className="boot-frame">
              <span className="boot-flash" />
              <span className="boot-ghost" />
              <span className="boot-marker" />
            </span>
            <div className="boot-content grid gap-3">
              <p
                className="boot-part flex items-center justify-between gap-4 type-label text-steel"
                style={at(0)}
              >
                <span>{`[ ${target.kicker} // ${target.code} ]`}</span>
                <span>{target.position}</span>
              </p>
              <SliceText
                overlay
                as="p"
                text={target.title}
                className="cut-title type-title text-bone"
              />
              <div
                className="boot-part flex items-end justify-between gap-4"
                style={at(3)}
              >
                <span className="type-micro text-steel">{target.meta}</span>
                <Barcode
                  value={target.path}
                  height={14}
                  className="text-bone"
                />
              </div>
            </div>
          </div>
          <div className="boot-bar">
            <span className="type-micro">{`Open // ${target.path}`}</span>
            <DotMatrix
              cols={6}
              rows={2}
              gap={4}
              className="boot-wait text-bone/70"
            />
          </div>
        </div>
      </div>

      <div className="cut-tag">
        <span className="boot-marker" style={at(0)} />
        <span className="type-label text-bone" style={at(1)}>
          {target.title}
        </span>
        <span className="type-micro text-steel" style={at(2)}>
          {target.code}
        </span>
      </div>
    </div>
  );
}
