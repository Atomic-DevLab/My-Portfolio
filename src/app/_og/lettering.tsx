import { setLine } from "@/lib/type-fit";
import { shapes, unitsPerEm } from "./fonts/title-shapes.json";

/*
  A title's letters, drawn as shapes: the typeface's heaviest cut with its
  second M, N and W, exactly as the pages set it. A page asks the font for
  those three (src/lib/fonts.ts, `orbitronCut`); what draws these pictures
  cannot, so scripts/type/build.mjs wrote every capital's outline down.
*/

const outlines: Record<string, string> = shapes;
/** How high a capital is, in ems. */
export const CAPITAL = 0.72;

/** Exactly as wide and as high as its letters, in one line. */
export function Lettering({
  text,
  size,
  fill,
  edge = 0,
  edgeColor,
}: {
  text: string;
  /** The type size, in px. */
  size: number;
  fill: string;
  /** A line around every letter, under all of them, in ems. */
  edge?: number;
  edgeColor?: string;
}) {
  const { placed, width } = setLine(text, "built");
  const scale = size / unitsPerEm;
  const [w, h] = [width * size, CAPITAL * size];
  const letters = placed.map(({ key, at }, index) => (
    <path
      key={index}
      d={outlines[key] ?? ""}
      transform={`translate(${at * unitsPerEm} 0)`}
    />
  ));
  // Room around them for the edge, and for what hangs below the line.
  const room = Math.ceil(size * 0.2);
  return (
    <svg
      width={w + 2 * room}
      height={h + 2 * room}
      viewBox={`${-room} ${-room} ${w + 2 * room} ${h + 2 * room}`}
      style={{ margin: -room }}
    >
      <g transform={`translate(0 ${h}) scale(${scale} ${-scale})`}>
        {edge > 0 && (
          <g stroke={edgeColor} strokeWidth={2 * edge * unitsPerEm}>
            {letters}
          </g>
        )}
        <g fill={fill}>{letters}</g>
      </g>
    </svg>
  );
}
