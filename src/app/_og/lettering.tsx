import { setLine } from "@/lib/type-fit";
import { mark, title } from "./fonts/shapes.json";

/*
  Big letters, drawn as shapes: a title's in the title face at its thinnest,
  and the MA mark's in the heaviest Orbitron, with its second M, exactly as
  the pages set them. A page asks a variable font for a weight and for its
  other letters. What draws these pictures (Satori) cannot, so
  scripts/type/build.mjs wrote every capital's outline down.
*/

type Letter = { key: string; at: number };

/** How high a capital is, in ems, and where a line's letters stand. */
const FACES = {
  title: {
    ...title,
    paths: title.paths as Record<string, string>,
    capital: 0.633,
    set: setLine as (text: string) => { placed: Letter[]; width: number },
  },
  mark: {
    ...mark,
    paths: mark.paths as Record<string, string>,
    capital: 0.72,
    /** One letter after the other: two initials need no fine setting. */
    set(text: string) {
      const widths = mark.widths as Record<string, number[]>;
      const keys = [...text.toUpperCase()].filter((key) => widths[key]);
      const first = widths[keys[0]]?.[1] ?? 0;
      let pen = -first;
      const placed = keys.map((key) => {
        const at = pen / 1000;
        pen += widths[key][0];
        return { key, at };
      });
      const last = widths[keys[keys.length - 1]]?.[2] ?? 0;
      return { placed, width: (pen - last) / 1000 };
    },
  },
};
type Face = keyof typeof FACES;

/** How wide a line is, in ems. */
export const widthOf = (text: string, face: Face) =>
  FACES[face].set(text).width;

/** Exactly as wide and as high as its letters, in one line. */
export function Lettering({
  text,
  size,
  fill,
  face = "title",
}: {
  text: string;
  /** The type size, in px. */
  size: number;
  fill: string;
  face?: Face;
}) {
  const { set, paths, unitsPerEm, capital } = FACES[face];
  const { placed, width } = set(text);
  const scale = size / unitsPerEm;
  const [w, h] = [width * size, capital * size];
  // Room for what hangs below the line, and for soft edges.
  const room = Math.ceil(size * 0.2);
  return (
    <svg
      width={w + 2 * room}
      height={h + 2 * room}
      viewBox={`${-room} ${-room} ${w + 2 * room} ${h + 2 * room}`}
      style={{ margin: -room }}
    >
      <g fill={fill} transform={`translate(0 ${h}) scale(${scale} ${-scale})`}>
        {placed.map(({ key, at }, index) => (
          <path
            key={index}
            d={paths[key] ?? ""}
            transform={`translate(${at * unitsPerEm} 0)`}
          />
        ))}
      </g>
    </svg>
  );
}
