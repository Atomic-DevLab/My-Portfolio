import type { CSSProperties } from "react";
import { DotMatrix } from "@/components/frames/Marks";
import { AmbientRegion } from "@/components/motion/AmbientRegion";

/** The traces' data packets: which keyframes carry each (boot.css). */
const packets = ["packet-a", "packet-b", "packet-c"];

/**
 * The structure behind a page's first screen (D26): a giant outlined word
 * (Ferro's word behind the subject, КИБЕРСИСТЕМ's wireframes), angular
 * traces ending in nodes (T-012 connector lines) and a red dot field
 * (КИБЕРСИСТЕМ). The red corner pieces were removed on 2026-12-06: the
 * owner found them extra. Lowest contrast on the page, so it never
 * competes with text. Decoration: hidden, ignores the pointer, not printed.
 *
 * Motion (D33): the backdrop is the far layer of the page's birth: it
 * fades up and settles a little less than the page (data-boot-backdrop),
 * and small data packets travel along the traces now and then, only while
 * the backdrop is on screen (AmbientRegion, boot.css).
 */
export function Backdrop({ word }: { word: string }) {
  return (
    <AmbientRegion
      data-boot-backdrop
      className="hud-print-hidden pointer-events-none absolute inset-x-0 top-0 -z-10 h-[min(100svh,54rem)] overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
    >
      <span className="absolute top-[6%] right-[-0.04em] font-display text-[length:var(--text-backdrop)] leading-(--text-backdrop--line-height) whitespace-nowrap text-transparent uppercase [-webkit-text-stroke:1px_var(--color-line)]">
        {word}
      </span>

      <svg
        className="absolute inset-0 hidden size-full fill-none stroke-current text-line md:block"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMin slice"
        focusable="false"
      >
        <g strokeWidth={1}>
          <path d="M0 132H176L224 180H420" vectorEffect="non-scaling-stroke" />
          <path
            d="M1440 640H1236L1188 592H1000L960 632H872"
            vectorEffect="non-scaling-stroke"
          />
          <path d="M640 0V36L680 76H820" vectorEffect="non-scaling-stroke" />
        </g>
        <g className="fill-current stroke-none text-line-strong">
          <rect x="417" y="177" width="6" height="6" />
          <rect x="869" y="629" width="6" height="6" />
          <rect x="817" y="73" width="6" height="6" />
        </g>
        <g className="fill-current stroke-none text-accent-bright">
          {packets.map((name, index) => (
            <rect
              key={name}
              x="-3"
              y="-3"
              width="6"
              height="6"
              className="hud-packet"
              style={{ "--packet": name, "--i": index } as CSSProperties}
            />
          ))}
        </g>
      </svg>

      <span className="absolute top-12 right-[30%] hidden lg:block">
        <DotMatrix cols={10} rows={5} gap={12} className="text-accent/35" />
      </span>
    </AmbientRegion>
  );
}
