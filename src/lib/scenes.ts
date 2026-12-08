/*
  Which scene cut a navigation plays (D24). Pure functions, so the rules
  are unit-tested (scenes.test.ts); SceneDirector applies them in the
  browser.
*/

/** full: first visit to a section. short: a repeat. reduced: crossfade. */
export type SceneKind = "full" | "short" | "reduced";

/**
 * The transition type a cut's navigation carries (D31): for it, <Scene>
 * gives the page snapshots no class, so they never animate.
 */
export const CUT_TRANSITION = "cut";

/**
 * A project's cover travels between its card and its case study (the
 * "cover" class, transitions.css), except in a cut, which covers the swap.
 */
export const COVER_SHARE = { [CUT_TRANSITION]: "none", default: "cover" };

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

type DocumentWithTransition = Document & {
  activeViewTransition?: { skipTransition(): void } | null;
};

/**
 * Jumps a running view transition to its end state. Returns false when
 * none is running. Browsers without `activeViewTransition` still expose
 * the transition's animations, which can be finished instead.
 */
export function skipActiveTransition(): boolean {
  const active = (document as DocumentWithTransition).activeViewTransition;
  if (active) {
    active.skipTransition();
    return true;
  }
  const running = document
    .getAnimations()
    .filter((animation) =>
      (animation.effect as KeyframeEffect | null)?.pseudoElement?.startsWith(
        "::view-transition",
      ),
    );
  running.forEach((animation) => animation.finish());
  return running.length > 0;
}
