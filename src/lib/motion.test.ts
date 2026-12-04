import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { duration, ease, intro, reveal, scene } from "./motion";

// The CSS tokens drive CSS transitions; motion.ts drives Motion. They must
// stay identical, or controls and animations would move differently.
const css = readFileSync(
  fileURLToPath(new URL("../app/globals.css", import.meta.url)),
  "utf8",
);

function cssToken(name: string) {
  const match = new RegExp(`--${name}:\\s*([^;]+);`).exec(css);
  if (!match) throw new Error(`--${name} not found in globals.css`);
  return match[1].trim();
}

describe("motion tokens match the CSS tokens", () => {
  it.each([
    ["ease-out-strong", ease.outStrong],
    ["ease-out-expo", ease.outExpo],
    ["ease-in-out-heavy", ease.inOutHeavy],
  ])("--%s", (name, curve) => {
    expect(cssToken(name)).toBe(`cubic-bezier(${curve.join(", ")})`);
  });

  it.each([
    ["duration-control", duration.control],
    ["duration-panel", duration.panel],
    ["duration-scene", duration.scene],
    ["duration-exit", scene.exit],
    ["duration-wipe", scene.wipe],
    ["duration-morph", scene.morph],
    ["duration-intro-draw", intro.draw],
    ["duration-intro-fill", intro.fill],
    ["duration-intro-exit", intro.exit],
  ])("--%s", (name, seconds) => {
    expect(cssToken(name)).toBe(`${Math.round(seconds * 1000)}ms`);
  });

  it("--distance-rise", () => {
    expect(cssToken("distance-rise")).toBe(`${reveal.distance}px`);
  });
});

describe("the intro", () => {
  it("stays under the 1.5 s cap (CLAUDE.md Motion rule 1)", () => {
    expect(intro.draw + intro.fill + intro.exit).toBeLessThan(1.5);
  });
});
