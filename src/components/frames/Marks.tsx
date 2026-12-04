import { cn } from "@/lib/cn";
import { barcodeBars } from "./barcode";

/*
  Small HUD marks from the T-012 sheets and the КИБЕРСИСТЕМ site (D26).
  All decoration: hidden from screen readers, coloured by currentColor,
  drawn with crisp edges so they land on whole device pixels.
*/

/** A decorative barcode for a value such as a file ID (same value, same bars). */
export function Barcode({
  value,
  height = 14,
  unit = 1,
  className,
}: {
  value: string;
  height?: number;
  /** Width of one bar unit in CSS px. */
  unit?: number;
  className?: string;
}) {
  const { bars, width } = barcodeBars(value);
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={width * unit}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      className={cn("shrink-0 fill-current", className)}
    >
      {bars.map((bar) => (
        <rect key={bar.x} x={bar.x} y={0} width={bar.width} height={height} />
      ))}
    </svg>
  );
}

/** A grid of small square dots (T-012 `::`, the КИБЕРСИСТЕМ red matrix). */
export function DotMatrix({
  cols,
  rows,
  gap = 8,
  dot = 2,
  className,
}: {
  cols: number;
  rows: number;
  /** Distance between dot origins, in px. */
  gap?: number;
  dot?: number;
  className?: string;
}) {
  const width = (cols - 1) * gap + dot;
  const height = (rows - 1) * gap + dot;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      className={cn("shrink-0 fill-current", className)}
    >
      {Array.from({ length: rows }, (_, row) =>
        Array.from({ length: cols }, (_, col) => (
          <rect
            key={`${row}-${col}`}
            x={col * gap}
            y={row * gap}
            width={dot}
            height={dot}
          />
        )),
      )}
    </svg>
  );
}

/** A small `+` crosshair mark. */
export function Cross({
  size = 9,
  className,
}: {
  size?: number;
  className?: string;
}) {
  const half = size / 2;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className={cn("shrink-0 stroke-current", className)}
    >
      <path d={`M${half} 0V${size}M0 ${half}H${size}`} strokeWidth={1} />
    </svg>
  );
}

/** Crosshair marks on the four corners of the nearest positioned box. */
export function CornerCrosses({ className }: { className?: string }) {
  const at = [
    "-top-[4.5px] -left-[4.5px]",
    "-top-[4.5px] -right-[4.5px]",
    "-bottom-[4.5px] -right-[4.5px]",
    "-bottom-[4.5px] -left-[4.5px]",
  ];
  return (
    <span aria-hidden="true" className={cn("pointer-events-none", className)}>
      {at.map((position) => (
        <Cross key={position} className={cn("absolute", position)} />
      ))}
    </span>
  );
}

/** The `//////////` stripe that opens a section bar (КИБЕРСИСТЕМ). */
export function Hatch({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "shrink-0 type-label tracking-[0.05em] select-none",
        className,
      )}
    >
      <span>{"///"}</span>
      <span className="hidden sm:inline">{"///////"}</span>
    </span>
  );
}

/** `>>` chevrons (T-012), pointing right. */
export function Chevrons({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 22 14"
      className={cn(
        "h-3.5 w-[22px] shrink-0 fill-none stroke-current",
        className,
      )}
    >
      <path
        d="M1 1l6 6-6 6M11 1l6 6-6 6"
        strokeWidth={2}
        strokeLinecap="square"
      />
    </svg>
  );
}

/** A warning triangle with its mark, for real warnings only (hazard). */
export function HazardTriangle({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 64 56"
      className={cn("shrink-0", className)}
    >
      <path
        d="M32 3L61 53H3Z"
        className="fill-none stroke-current"
        strokeWidth={2}
        strokeLinejoin="miter"
      />
      <path d="M29 20h6l-1 17h-4z M29 41h6v6h-6z" className="fill-current" />
    </svg>
  );
}

/**
 * A chunky red angular corner piece (the КИБЕРСИСТЕМ hero). Drawn for the
 * top-right corner; `flip` turns it for the bottom-left.
 */
export function CornerPiece({
  flip = false,
  className,
}: {
  flip?: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 120 150"
      className={cn("fill-current", flip && "rotate-180", className)}
    >
      <polygon points="0,0 44,0 44,2 0,2" />
      <polygon points="52,0 98,0 120,22 120,92 112,92 112,26 94,8 52,8" />
      <polygon points="112,102 120,102 120,138 112,146" />
      <polygon points="72,14 90,14 104,28 104,46 98,46 98,31 87,20 72,20" />
    </svg>
  );
}
