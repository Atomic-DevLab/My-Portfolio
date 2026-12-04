import { site } from "@/content/site";
import { BrandMark } from "./BrandMark";

/** One 45-degree corner of the outline, drawn across its 12 x 12 box. */
function Corner({ className }: { className: string }) {
  return (
    <svg className={`intro-corner ${className}`} viewBox="0 0 12 12">
      <path d="M0 12L12 0" />
    </svg>
  );
}

/**
 * The intro (D24): the MA mark traces its outline, fills, then flies into
 * the header while the cover panel slides away. Once per session, under
 * 1.5 s, and any key, click or tap skips it.
 *
 * Server-rendered and hidden by default. The boot script in the root
 * layout (src/lib/intro-script.ts) shows it before the first paint, only
 * on a session's first page, and runs it without waiting for React. So:
 * - without JavaScript it never appears, and the page is just there;
 * - a returning visitor never sees it flash;
 * - it can be skipped from the first frame, even on a slow phone.
 *
 * Every moving part is a transform or opacity, which the browser animates
 * off the main thread: the intro plays while a first visit is still
 * loading and starting up the page, and must not stutter then. The
 * outline is four CSS-border edges that grow (crisp at any display
 * scaling), and the fill is revealed by a black cover sliding off it.
 *
 * The page's real content is already rendered underneath (content first).
 * Decoration only, so it is hidden from screen readers.
 */
export function Intro() {
  return (
    <div aria-hidden="true" className="intro">
      <div className="intro-panel" />
      <div className="intro-stage">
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
        <p className="intro-name type-label text-steel">{site.name}</p>
      </div>
    </div>
  );
}
