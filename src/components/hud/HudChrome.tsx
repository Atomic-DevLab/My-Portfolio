import { Frame } from "@/components/frames/Frame";
import type { FrameShape } from "@/components/frames/geometry";
import { site } from "@/content/site";

// The viewport frame: the chassis of the Win Youth phone HUD and the edge
// notches and bars of the Subject 25 and Project Talos pieces.
const phoneShape: FrameShape = {
  cuts: { tl: 12, tr: 12, br: 12, bl: 12 },
  bars: [{ edge: "bottom", align: "center", length: 64 }],
};

const wideShape: FrameShape = {
  cuts: { tl: 24, tr: 24, br: 24, bl: 24 },
  notches: [{ edge: "right", align: "center", length: 160, depth: 6 }],
  bars: [
    { edge: "top", offset: 72, length: 56 },
    { edge: "bottom", align: "center", length: 240 },
  ],
};

/**
 * The HUD layer over the whole site: a frame around the viewport, a ridge
 * of ticks, vertical readouts in the side gutters, film grain and
 * scanlines.
 *
 * Purely decorative: hidden from assistive technology, ignores the
 * pointer, never printed. Everything sits inside the page gutters (the
 * frame is inset less than the gutter), so it never covers content.
 */
export function HudChrome() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 print:hidden"
    >
      <div className="absolute inset-1.5 md:hidden">
        <Frame shape={phoneShape} barThickness={3} className="size-full" />
      </div>
      <div className="absolute inset-3 hidden md:block">
        <Frame shape={wideShape} barThickness={4} className="size-full" />
      </div>

      <span className="absolute top-1/2 left-4 hidden h-28 w-1.5 -translate-y-1/2 bg-[repeating-linear-gradient(to_bottom,currentColor_0_1px,transparent_1px_6px)] text-line-strong md:block" />

      <p className="absolute bottom-28 left-6 hidden rotate-180 type-micro text-ghost [writing-mode:vertical-rl] lg:block">
        &gt; Status: online {"//"} uplink stable
      </p>
      <p className="absolute top-28 right-6 hidden type-micro text-ghost [writing-mode:vertical-rl] lg:block">
        Dossier {"//"} {site.shortName} {"//"} {site.established}
      </p>

      <div className="absolute inset-0 hud-grain contrast-more:hidden forced-colors:hidden" />
      <div className="absolute inset-0 hud-scanlines contrast-more:hidden forced-colors:hidden" />
    </div>
  );
}
