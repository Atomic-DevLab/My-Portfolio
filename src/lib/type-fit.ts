import widths from "@/fonts/title-widths.json";

/*
  Titles are set like a film's (D39): in one line from margin to margin on
  a wide screen, one word under the other on a narrow one, and always as
  big as that allows. The browser can only fit text by measuring it, late
  and in JavaScript. We know the typeface's own widths, so how wide every
  title is gets worked out here, at build time, and CSS does the rest:
  font-size = room / width (`type-giant` in globals.css).
*/

type Letters = Record<string, number[]>;
type Widths = {
  space: number;
  /** A letter's advance, and the empty space at its two ends. */
  letters: Letters;
  /** The same for the designer's second M, N and W (fonts.ts). */
  built: Letters;
  /** What two letters move together when they meet (kerning). */
  pairs: Record<string, number>;
};
const { space, letters, built, pairs }: Widths = widths;

/** Which M, N and W: a page's own title has the built ones, and every
 *  smaller title the plain ones, which are easier to read. */
export type Cut = "built" | "plain";
const NONE: Letters = {};

/** An unknown letter falls back to another font: assume a wide one. */
const UNKNOWN = [1500, 0, 0];

/**
 * Where every letter of a line stands, in ems from its first letter's ink.
 * The share images are drawn from this, letter by letter (src/app/_og).
 */
export function setLine(line: string, cut: Cut) {
  const second = cut === "built" ? built : NONE;
  const of = (key: string) => second[key] ?? letters[key] ?? UNKNOWN;
  // A browser takes the built letters for another font, and never moves
  // letters of two fonts together.
  const kern = (one: string, next: string) =>
    one in second || next in second ? 0 : (pairs[one + next] ?? 0);
  const keys = [...line.toUpperCase()];
  const start = of(keys[0])[1];
  let pen = -start;
  const placed = keys.map((key, index) => {
    const at = pen;
    pen += key === " " ? space : of(key)[0] + kern(key, keys[index + 1] ?? "");
    return { key, at: at / 1000 };
  });
  const width = pen - of(keys[keys.length - 1])[2];
  return { placed, width: width / 1000, start: start / 1000 };
}

/** Two words share a line only while they stay this short together. */
const LINE = 10;

/** "Project Talos" -> ["Project", "Talos"], "About me" -> ["About me"]. */
export function titleLines(title: string): string[] {
  const lines: string[] = [];
  for (const word of title.split(" ")) {
    const last = lines.at(-1);
    if (last && `${last} ${word}`.length <= LINE)
      lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

export type FittedTitle = {
  /** Its lines on a narrow screen; one after the other on a wide one. Each
   *  with the empty space before its first letter, in ems. */
  lines: { text: string; start: number }[];
  /** How wide it gets, in ems: in one line on a wide screen… */
  wide: number;
  /** …and in lines on a narrow one. */
  narrow: number;
};

/** Everything CSS needs to set a title (PosterTitle, ListTitle). */
export function fitTitle(title: string, cut: Cut): FittedTitle {
  const lines = titleLines(title).map((text) => ({
    text,
    ...setLine(text, cut),
  }));
  return {
    lines: lines.map(({ text, start }) => ({ text, start })),
    wide: setLine(title, cut).width,
    narrow: Math.max(...lines.map(({ width }) => width)),
  };
}
