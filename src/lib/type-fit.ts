import widths from "@/fonts/title-widths.json";

/*
  Titles are set like a film's (D39): in one line from margin to margin on
  a wide screen, one word under the other on a narrow one, and always as
  big as that allows. The browser can only fit text by measuring it, late
  and in JavaScript. We know the typeface's own widths, so how wide every
  title is gets worked out here, at build time, and CSS does the rest:
  font-size = room / width (`type-giant` in globals.css).
*/

type Widths = {
  space: number;
  /** The air between two letters (--title-track). */
  track: number;
  /** A letter's advance, and the empty space at its two ends. */
  letters: Record<string, number[]>;
  /** What two letters move together when they meet (kerning). */
  pairs: Record<string, number>;
};
const { space, track, letters, pairs }: Widths = widths;

/** An unknown letter falls back to another font: assume a wide one. */
const UNKNOWN = [1500, 0, 0];

/**
 * Where every letter of a line stands, in ems from its first letter's ink.
 * The share images are drawn from this, letter by letter (src/app/_og).
 */
export function setLine(line: string) {
  const of = (key: string) => letters[key] ?? UNKNOWN;
  const keys = [...line.toUpperCase()];
  const start = of(keys[0])[1];
  let pen = -start;
  const placed = keys.map((key, index) => {
    const at = pen;
    pen +=
      track +
      (key === " "
        ? space
        : of(key)[0] + (pairs[key + (keys[index + 1] ?? "")] ?? 0));
    return { key, at: at / 1000 };
  });
  const width = pen - track - of(keys[keys.length - 1])[2];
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
export function fitTitle(title: string): FittedTitle {
  const lines = titleLines(title).map((text) => ({
    text,
    ...setLine(text),
  }));
  return {
    lines: lines.map(({ text, start }) => ({ text, start })),
    wide: setLine(title).width,
    narrow: Math.max(...lines.map(({ width }) => width)),
  };
}
