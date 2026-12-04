import { CornerPiece, DotMatrix } from "@/components/frames/Marks";

/**
 * The structure behind a page's first screen (D26): a giant outlined word
 * (Ferro's word behind the subject, КИБЕРСИСТЕМ's wireframes), angular
 * traces ending in nodes (T-012 connector lines), red corner pieces and a
 * red dot field (КИБЕРСИСТЕМ). Lowest contrast on the page, so it never
 * competes with text. Decoration: hidden, ignores the pointer, not printed.
 */
export function Backdrop({ word }: { word: string }) {
  return (
    <div
      aria-hidden="true"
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
      </svg>

      <CornerPiece className="absolute top-3 right-0 hidden w-16 text-accent lg:block" />
      <CornerPiece
        flip
        className="absolute bottom-[7%] left-0 hidden w-16 text-accent lg:block"
      />
      <DotMatrix
        cols={10}
        rows={5}
        gap={12}
        className="absolute top-12 right-[30%] hidden text-accent/35 lg:block"
      />
    </div>
  );
}
