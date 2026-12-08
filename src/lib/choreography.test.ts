import { describe, expect, it } from "vitest";
import {
  boot,
  bootPace,
  bootTotal,
  CASCADE_MAX,
  choreographyCss,
  cut,
  cutTotal,
  end,
  intro,
  introTotal,
  largeFlashes,
  peakFlashes,
  revealTotal,
  scaffoldOut,
} from "./choreography";

/*
  The rules of the cinematic sequences (D31). Interim set, kept to what the
  build needs while the owner reviews the scenes; the full pass (verify
  checks, more readability rules) follows approval.
*/

describe("the grammar: line, shell, scaffold, data, signal, lock", () => {
  it("intro: the line draws before the box unfolds on it", () => {
    expect(intro.horizon.start).toBeLessThan(intro.box.start);
    expect(intro.box.start).toBeLessThan(intro.scaffold.start);
  });

  it("intro: nothing moves during the still beat", () => {
    for (const value of Object.values(intro)) {
      if (typeof value === "object") {
        expect(value.start).toBeGreaterThanOrEqual(intro.still);
      }
    }
  });

  it("assembly: shells first, data next, the red signal last", () => {
    expect(boot.plate.start).toBeLessThan(boot.slice.start);
    expect(boot.slice.start).toBeLessThan(boot.scan.start);
    for (const span of [boot.flick, boot.scan, boot.line, boot.sweep]) {
      expect(span.start).toBeLessThan(boot.signal.start);
    }
  });

  it("assembly: every part lands within its total", () => {
    const cascaded = [boot.flick, boot.scan, boot.signal];
    for (const span of cascaded) {
      expect(end(span) + boot.stagger * 3).toBeLessThanOrEqual(bootTotal);
    }
    expect(end(boot.flick) + boot.stagger * CASCADE_MAX).toBeLessThanOrEqual(
      bootTotal,
    );
    expect(end(boot.planeSettle)).toBeLessThanOrEqual(bootTotal);
    expect(end(boot.rest)).toBeLessThanOrEqual(bootTotal);
  });
});

describe("the intro", () => {
  it("forms the page in the planes before they settle", () => {
    expect(intro.form + bootTotal).toBeLessThanOrEqual(
      intro.settle.start + intro.settle.duration / 2,
    );
  });

  it("a phone's page forms before the clock ends", () => {
    expect(
      intro.veil.start + bootTotal * bootPace.introCompact,
    ).toBeLessThanOrEqual(intro.total);
  });

  it("everything lands before the clock ends", () => {
    for (const span of [intro.flight, intro.settle, intro.rest]) {
      expect(end(span)).toBeLessThanOrEqual(introTotal());
    }
  });

  it("shows the mark before it leaves", () => {
    expect(end(intro.markFill)).toBeLessThanOrEqual(intro.flight.start);
  });
});

describe("scene cuts", () => {
  it("navigates only once the box has booted and the screen is still", () => {
    for (const span of [
      cut.full.close,
      cut.full.box,
      cut.full.boxLock,
      cut.full.scaffold,
      cut.full.boxTitle,
      cut.full.bar,
    ]) {
      expect(end(span)).toBeLessThanOrEqual(cut.full.push);
    }
    // The bar's text flicks on once the bar is 60% drawn.
    const barText =
      cut.full.bar.start +
      cut.full.bar.duration * 0.6 +
      cut.full.boxData.duration;
    expect(barText).toBeLessThanOrEqual(cut.full.push - 60);
    expect(end(cut.full.boxTitle)).toBeLessThanOrEqual(cut.full.push - 60);
    expect(end(cut.short.close)).toBeLessThanOrEqual(cut.short.push);
    expect(end(cut.short.tag)).toBeLessThanOrEqual(cut.short.push);
  });

  it("holds still while the browser swaps the pages", () => {
    for (const kind of ["full", "short"] as const) {
      expect(cut[kind].open.start).toBeGreaterThanOrEqual(cut[kind].still);
      expect(cut[kind].form).toBeGreaterThanOrEqual(cut[kind].still);
    }
    expect(cut.full.fold.start).toBeGreaterThanOrEqual(cut.full.still);
  });

  it("a repeat is shorter than a first visit", () => {
    expect(cutTotal("short")).toBeLessThan(cutTotal("full"));
  });

  it("the guide lines leave once the planes lock", () => {
    expect(end(scaffoldOut("full"))).toBeLessThanOrEqual(revealTotal("full"));
  });
});

describe("flash safety (WCAG 2.3.1, CLAUDE.md Motion rule 8)", () => {
  it.each(["full", "short", "intro"] as const)(
    "%s: at most three large flashes in any second",
    (sequence) => {
      expect(peakFlashes(largeFlashes(sequence))).toBeLessThanOrEqual(3);
    },
  );

  it("the waiting dots blink at most three times a second", () => {
    expect(1000 / cut.wait.blink).toBeLessThanOrEqual(3);
  });

  it("counts flashes per window", () => {
    expect(peakFlashes([0, 100, 200, 300, 1500])).toBe(4);
    expect(peakFlashes([0, 1000, 2000])).toBe(1);
  });
});

/** A time as choreographyCss writes it: stretched by the scene console. */
const css = (ms: number) => `calc(${ms}ms * var(--slowmo, 1))`;
/** An assembly time: also multiplied by its pace. */
const paced = (ms: number) =>
  `calc(${ms}ms * var(--slowmo, 1) * var(--boot-pace, 1))`;

describe("choreographyCss", () => {
  it("exposes every timing as a custom property", () => {
    expect(choreographyCss).toContain(
      `--cut-full-close-start:${css(cut.full.close.start)}`,
    );
    expect(choreographyCss).toContain(
      `--cut-short-tag-out-duration:${css(cut.short.tagOut.duration)}`,
    );
    expect(choreographyCss).toContain(
      `--intro-box-title-duration:${css(intro.boxTitle.duration)}`,
    );
    expect(choreographyCss).toContain(
      `--boot-sweep-start:${paced(boot.sweep.start)}`,
    );
    expect(choreographyCss).toContain(`--boot-stagger:${paced(boot.stagger)}`);
    expect(choreographyCss.startsWith(":root{")).toBe(true);
  });

  it("sets the pace of each kind of assembly", () => {
    expect(choreographyCss).toContain(
      `:root[data-boot="full"]{--boot-pace:${bootPace.full}}`,
    );
    expect(choreographyCss).toContain(
      `:root[data-boot="short"]{--boot-pace:${bootPace.short}}`,
    );
  });
});
