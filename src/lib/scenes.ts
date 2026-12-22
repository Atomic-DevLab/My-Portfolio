/*
  Which scene cut a navigation plays (D24). Pure functions, so the rules
  are unit-tested (scenes.test.ts); SceneDirector applies them in the
  browser.
*/

/** full: first visit to a section. short: a repeat. reduced: crossfade. */
export type SceneKind = "full" | "short" | "reduced";

/**
 * The section a path belongs to. Every case study counts as one section,
 * so a recruiter opening seven files sees the full cut once, not seven
 * times (CLAUDE.md Motion rule 3).
 */
export function sectionOf(pathname: string): string {
  const [first = "", second] = pathname.split("/").filter(Boolean);
  if (first === "") return "home";
  if (first === "work") return second ? "file" : "archive";
  return first;
}

export function sceneFor(
  pathname: string,
  visited: ReadonlySet<string>,
  reduced: boolean,
): SceneKind {
  if (reduced) return "reduced";
  return visited.has(sectionOf(pathname)) ? "short" : "full";
}
