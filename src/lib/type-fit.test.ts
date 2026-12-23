import { describe, expect, it } from "vitest";
import { plates } from "@/content/pages";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import widths from "@/fonts/title-widths.json";
import { fitTitle, setLine, titleLines } from "./type-fit";

const titles = [
  site.name,
  ...Object.values(plates).map(({ title }) => title),
  ...projects.map(({ title }) => title),
];
const { letters, built, pairs, space } = widths;

describe("titleLines", () => {
  it("gives every word a line, unless two are short together", () => {
    expect(titleLines("Project Talos")).toEqual(["Project", "Talos"]);
    expect(titleLines("About me")).toEqual(["About me"]);
    expect(titleLines("Start a conversation")).toEqual([
      "Start a",
      "conversation",
    ]);
  });
});

describe("setLine", () => {
  it("knows every letter the site's titles use", () => {
    for (const title of titles)
      for (const letter of title.toUpperCase().replaceAll(" ", ""))
        expect(letters, letter).toHaveProperty([letter]);
  });

  it("measures from the first letter's edge to the last one's", () => {
    for (const [cut, [advance, start, end]] of [
      ["plain", letters.M],
      ["built", built.M],
    ] as const)
      expect(setLine("M", cut)).toEqual({
        placed: [{ key: "M", at: -start / 1000 }],
        width: (advance - start - end) / 1000,
        start: start / 1000,
      });
  });

  it("puts every letter after the one before it, and after a space", () => {
    const [a, , m] = setLine("A M", "plain").placed;
    expect(m.at - a.at).toBeCloseTo((letters.A[0] + space) / 1000, 6);
  });

  it("moves two letters together where the typeface does", () => {
    const [l, v] = setLine("LV", "plain").placed;
    expect(pairs.LV).toBeLessThan(0);
    expect(v.at - l.at).toBeCloseTo((letters.L[0] + pairs.LV) / 1000, 6);
  });

  it("never moves the letters that come from the second font", () => {
    for (const pair of Object.keys(pairs).filter((p) => /[MNW]/.test(p))) {
      const [one, two] = setLine(pair, "built").placed;
      const width = { ...letters, ...built }[pair[0]]?.[0];
      expect(two.at - one.at, pair).toBeCloseTo(Number(width) / 1000, 6);
    }
  });

  it("knows the built letters for exactly the three the page asks for", () => {
    expect(Object.keys(built)).toEqual(["M", "N", "W"]);
    expect(setLine("NEXUS", "built")).not.toEqual(setLine("NEXUS", "plain"));
    expect(setLine("TALOS", "built")).toEqual(setLine("TALOS", "plain"));
  });
});

describe("fitTitle", () => {
  it("fits one line on a wide screen and the widest line on a narrow one", () => {
    const { lines, wide, narrow } = fitTitle("Project Talos", "plain");
    expect(lines.map(({ text }) => text)).toEqual(["Project", "Talos"]);
    expect(wide).toBe(setLine("Project Talos", "plain").width);
    expect(narrow).toBe(setLine("Project", "plain").width);
  });
});
