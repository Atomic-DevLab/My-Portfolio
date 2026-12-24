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
const { letters, pairs, space, track } = widths;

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
    const [advance, start, end] = letters.M;
    expect(setLine("M")).toEqual({
      placed: [{ key: "M", at: -start / 1000 }],
      width: (advance - start - end) / 1000,
      start: start / 1000,
    });
  });

  it("puts every letter after the one before it, and after a space", () => {
    const [a, , m] = setLine("A M").placed;
    const air = 2 * track;
    expect(m.at - a.at).toBeCloseTo((letters.A[0] + space + air) / 1000, 6);
  });

  it("moves two letters together where the typeface does", () => {
    const [l, v] = setLine("LV").placed;
    expect(pairs.LV).toBeLessThan(0);
    const moved = letters.L[0] + pairs.LV + track;
    expect(v.at - l.at).toBeCloseTo(moved / 1000, 6);
  });
});

describe("fitTitle", () => {
  it("fits one line on a wide screen and the widest line on a narrow one", () => {
    const { lines, wide, narrow } = fitTitle("Project Talos");
    expect(lines.map(({ text }) => text)).toEqual(["Project", "Talos"]);
    expect(wide).toBe(setLine("Project Talos").width);
    expect(narrow).toBe(setLine("Project").width);
  });
});
