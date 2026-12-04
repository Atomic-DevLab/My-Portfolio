import { describe, expect, it } from "vitest";
import { sceneFor, sectionOf } from "./scenes";

describe("sectionOf", () => {
  it.each([
    ["/", "home"],
    ["/work", "archive"],
    ["/work/", "archive"],
    ["/work/nexus", "file"],
    ["/work/project-talos", "file"],
    ["/about", "about"],
    ["/contact", "contact"],
    ["/nope", "nope"],
  ])("%s is %s", (path, section) => {
    expect(sectionOf(path)).toBe(section);
  });
});

describe("sceneFor", () => {
  const visited = new Set(["home", "file"]);

  it("plays the full cut on the first visit to a section", () => {
    expect(sceneFor("/about", visited, false)).toBe("full");
    expect(sceneFor("/work", visited, false)).toBe("full");
  });

  it("plays the short cut on a repeat visit", () => {
    expect(sceneFor("/", visited, false)).toBe("short");
  });

  it("treats every case study as one section", () => {
    expect(sceneFor("/work/a-file-never-opened", visited, false)).toBe("short");
  });

  it("crossfades whenever motion is reduced", () => {
    expect(sceneFor("/about", visited, true)).toBe("reduced");
    expect(sceneFor("/", visited, true)).toBe("reduced");
  });
});
