import type { CSSProperties } from "react";
import { BrandMark } from "./BrandMark";
import { Barcode } from "@/components/frames/Marks";
import { Scaffold } from "@/components/motion/Scaffold";
import { SliceText } from "@/components/motion/SliceText";
import { site } from "@/content/site";

/** One 45-degree corner of the mark's outline, drawn across its 12 x 12 box. */
function Corner({ className }: { className: string }) {
  return (
    <svg className={`intro-corner ${className}`} viewBox="0 0 12 12">
      <path d="M0 12L12 0" />
    </svg>
  );
}

/** A place in the box's cascade (transitions.css). */
const at = (index: number) => ({ "--bi": index }) as CSSProperties;

/**
 * The intro (D31, after the owner's review of D30 and the "Three FUIs"
 * reference). A line draws across the dark; the operator's box unfolds
 * from it, its brackets lock on, and it boots (the mark traces and fills,
 * the name locks in, the bar draws). Guide lines reach the side spaces,
 * where the page is born on tilted screens (boot.css). Then the box folds,
 * the mark flies into the header, and the page swings flat and locks.
 * Once per session, and any key, click or tap skips it.
 *
 * Server-rendered and hidden by default. The boot script in the root
 * layout (src/lib/intro-script.ts) shows it before the first paint, only
 * on a session's first page, and runs it without waiting for React. So:
 * - without JavaScript it never appears, and the page is just there;
 * - a returning visitor never sees it flash;
 * - it can be skipped from the first frame, even on a slow phone.
 *
 * Every part moves by transform or opacity only, timed by
 * src/lib/choreography.ts, so it all runs on the compositor while the
 * page loads. The page's real content is rendered underneath (content
 * first). Decoration only, so it is hidden from screen readers, and every
 * readout on it is real.
 */
export function Intro() {
  return (
    <>
      <span aria-hidden="true" className="intro-veil" />
      <div aria-hidden="true" className="intro">
        <span className="intro-clock" />
        <Scaffold horizon />
        <div className="cut-stage">
          <div className="boot-panel">
            <div className="boot-box intro-box">
              <span className="boot-frame">
                <span className="boot-flash" />
                <span className="boot-ghost" />
                <span className="boot-marker" />
              </span>
              <div className="intro-mark" data-intro-mark>
                <BrandMark className="intro-fill" />
                <span className="intro-cover" />
                <span className="intro-outline">
                  <span className="intro-edge intro-edge-top" />
                  <span className="intro-edge intro-edge-right" />
                  <span className="intro-edge intro-edge-bottom" />
                  <span className="intro-edge intro-edge-left" />
                  <Corner className="intro-corner-tl" />
                  <Corner className="intro-corner-br" />
                </span>
              </div>
              <div className="boot-content grid min-w-0 gap-2">
                <p className="boot-part type-micro text-steel" style={at(0)}>
                  [ Dossier // MA-000 ]
                </p>
                <SliceText
                  overlay
                  as="p"
                  text={site.name}
                  className="type-label text-bone"
                />
                <p className="boot-part type-micro text-steel" style={at(3)}>
                  {site.role}
                </p>
              </div>
            </div>
            <div className="boot-bar">
              <span className="type-micro whitespace-nowrap max-sm:[--tracking-label:0.04em]">
                Base // {site.base} {site.timeZoneLabel}
              </span>
              <Barcode
                value={site.name}
                height={10}
                className="text-bone/80 max-[22.4rem]:hidden"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
