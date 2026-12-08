import { Dial } from "@/components/frames/Marks";
import { designations, slogans } from "@/content/keywords";
import { LocalTime } from "./LocalTime";
import { RouteReadout } from "./RouteReadout";

/**
 * The edge rails (D32, the owner's request, 2026-12-08): the screen's
 * margins carry the dossier's keywords and readouts, after the peripheral
 * HUD in the "Three FUIs" reference, so wide screens are no longer empty
 * at the sides. (A scattered-keyword version was tried and reverted at
 * the owner's review: the rails filled the space better.)
 *
 * - From 64rem: a vertical keyword strip in each gutter, between ticks,
 *   and on the right a scroll gauge that tracks the page's real scroll
 *   position (a CSS scroll-driven animation, on the compositor).
 * - From 105rem (the content's 90rem plus wide margins): readouts too,
 *   a step larger to fill the margin: the route, the owner's local time,
 *   the archive count, a class and a slogan, a dial.
 *
 * Fixed, beside the content, never over it: each rail is exactly as wide
 * as the margin plus the gutter. Page chrome like the header, so it stays
 * through the scene cuts (above their covers) and arrives with the rest
 * of the page in the intro (boot.css). Structure layer, so `line-strong`
 * and steel at most. Decoration: hidden from screen readers, ignores the
 * pointer, never printed.
 */
export function EdgeHud() {
  return (
    <div aria-hidden="true" className="edge-hud hud-print-hidden">
      <div className="edge-rail edge-rail-l">
        <div className="edge-wide">
          <span className="text-line-strong">{designations[0]}</span>
          <RouteReadout className="text-steel" />
        </div>
        <span className="edge-tick" />
        <span className="edge-vertical hud-vertical text-line-strong">
          {designations[1]} {"//"} {designations[2]}
        </span>
        <span className="edge-tick" />
        <div className="edge-wide">
          <span className="text-line-strong">{designations[4]}</span>
          <span className="text-line-strong">{designations[3]}</span>
        </div>
      </div>
      <div className="edge-rail edge-rail-r">
        <div className="edge-wide">
          <LocalTime className="text-steel" />
          <span className="text-line-strong">{designations[7]}</span>
        </div>
        <span className="edge-gauge">
          <span className="edge-gauge-mark" />
        </span>
        <span className="edge-vertical text-line-strong">{slogans[0]}</span>
        <div className="edge-wide">
          <Dial className="h-[1.375rem] w-14 text-line-strong" />
          <span className="text-line-strong">{slogans[1]}</span>
          <span className="text-line-strong">{designations[6]}</span>
        </div>
      </div>
    </div>
  );
}
