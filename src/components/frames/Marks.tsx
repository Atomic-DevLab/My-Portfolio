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

/** The arrow: one thin line into a 45-degree head, like the letters. */
export function Arrow({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={44}
      height={18}
      viewBox="0 0 44 18"
      className={cn("shrink-0 fill-none stroke-current", className)}
    >
      <path d="M0 9h42M34.5 1.5 42 9l-7.5 7.5" strokeWidth={1.75} />
    </svg>
  );
}

/** The `//////////` stripe that opens a section bar (КИБЕРСИСТЕМ). Where
 *  the room is short it shows fewer strokes, never half a one: the rest
 *  break onto lines that are cut off. */
export function Hatch({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "h-lh min-w-0 overflow-hidden type-label tracking-[0.05em] break-all select-none",
        className,
      )}
    >
      <span>{"///"}</span>
      <span className="hidden sm:inline">{"///////"}</span>
    </span>
  );
}

/** `>>` chevrons (T-012), pointing right. */
/**
 * A track (D32), after the bottom bar in the "Three FUIs" reference: a
 * `//` stripe between two chevrons pointing out. Structure, not a control.
 */
export function Track({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-center gap-2 text-line-strong select-none",
        className,
      )}
    >
      <svg
        viewBox="0 0 6 10"
        className="h-2.5 w-1.5 fill-none stroke-current"
        focusable="false"
      >
        <path d="M5 1L1 5l4 4" strokeWidth={1.5} strokeLinecap="square" />
      </svg>
      <span className="type-label tracking-[0.05em]">{"//////////////"}</span>
      <svg
        viewBox="0 0 6 10"
        className="h-2.5 w-1.5 fill-none stroke-current"
        focusable="false"
      >
        <path d="M1 1l4 4-4 4" strokeWidth={1.5} strokeLinecap="square" />
      </svg>
    </span>
  );
}

/**
 * A dial (D32), after the ring between two chevrons in the "Three FUIs"
 * reference's corner HUD. Decoration; the caller sets its size (40:16).
 */
export function Dial({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 40 16"
      className={cn("shrink-0 fill-none stroke-current", className)}
    >
      <path d="M5 4L1 8l4 4M35 4l4 4-4 4" strokeWidth={1.5} />
      <circle cx="20" cy="8" r="6.5" strokeWidth={1} />
      <circle cx="20" cy="8" r="2" className="fill-current stroke-none" />
    </svg>
  );
}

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
