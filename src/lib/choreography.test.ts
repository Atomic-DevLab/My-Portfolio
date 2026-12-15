import { describe, expect, it } from "vitest";
import {
  birthTotal,
  BLOCKS_AFTER_FIRST,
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
  place,
  seedLife,
} from "./choreography";

/*
  The rules of the cinematic sequences (D31, D33). Interim set, kept to what the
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

  it("birth: line, then shell, then data, the red signal last", () => {
    expect(boot.line.start).toBeLessThan(boot.shell.start);
    expect(boot.shell.start).toBeLessThan(boot.close.start);
    for (const span of [boot.slice, boot.flick, boot.scan, boot.sweep]) {
      expect(span.start).toBeGreaterThan(boot.shell.start);
      expect(span.start).toBeLessThan(boot.signal.start);
    }
  });

  it("birth: every part of the last block lands within the total", () => {
    const last = boot.block * BLOCKS_AFTER_FIRST;
    const cascade = place(Math.ceil(CASCADE_MAX)) * boot.stagger;
    expect(last + end(boot.flick) + cascade).toBeLessThanOrEqual(bootTotal);
    expect(
      last + end(boot.signal) + place(2) * boot.stagger,
    ).toBeLessThanOrEqual(bootTotal);
    for (const span of [boot.scan, boot.sweep, boot.slice, boot.cool]) {
      expect(last + end(span)).toBeLessThanOrEqual(bootTotal);
    }
    expect(last + seedLife).toBeLessThanOrEqual(bootTotal);
    expect(end(boot.rest)).toBe(bootTotal);
  });

  it("birth: the cascade is uneven but keeps its order", () => {
    const places = Array.from({ length: 11 }, (_, i) => place(i));
    for (let i = 1; i < places.length; i++) {
      expect(places[i]).toBeGreaterThan(places[i - 1]);
    }
    const gaps = places.slice(1).map((value, i) => value - places[i]);
    expect(new Set(gaps.map((gap) => gap.toFixed(2))).size).toBeGreaterThan(3);
  });

  it("birth: 1.8 s on a first visit, 0.9 s on a repeat (the owner's call)", () => {
    expect(birthTotal(bootPace.full)).toBe(1800);
    expect(birthTotal(bootPace.intro)).toBe(1800);
    expect(birthTotal(bootPace.short)).toBe(900);
    expect(birthTotal(bootPace.reveal)).toBeLessThanOrEqual(900);
  });

  it("birth: a block's parts stay in reading order", () => {
    expect(boot.seed.start).toBeLessThanOrEqual(boot.line.start);
    expect(end(boot.line)).toBeLessThanOrEqual(boot.cool.start);
    expect(boot.plate.start).toBeGreaterThan(boot.line.start);
    expect(end(boot.seed)).toBeLessThan(boot.seedOut.start);
    expect(boot.rowGap).toBeLessThan(boot.rowLine);
  });
});

describe("the intro", () => {
  const birth = birthTotal(bootPace.intro);

  it("is born a beat after the box folds, before the clock ends", () => {
    expect(intro.veil.start).toBeGreaterThanOrEqual(intro.fold.start);
    expect(intro.form - intro.fold.start).toBeGreaterThanOrEqual(120);
    expect(intro.form).toBeLessThan(end(intro.veil));
    expect(intro.form + birth).toBeLessThanOrEqual(intro.total);
  });

  it("everything lands before the clock ends", () => {
    for (const span of [intro.flight, intro.scaffoldOut, intro.rest]) {
      expect(end(span)).toBeLessThanOrEqual(introTotal());
    }
  });

  it("the footer and rails finish with the page", () => {
    expect(end(intro.rest)).toBe(intro.form + birth);
  });

  it("the guide lines fold away with the box", () => {
    expect(intro.scaffoldOut).toEqual(intro.fold);
  });

  it("shows the mark before it leaves", () => {
    expect(end(intro.markFill)).toBeLessThanOrEqual(intro.flight.start);
  });

  it("holds the booted box long enough to read", () => {
    expect(intro.fold.start - end(intro.boxTitle)).toBeGreaterThanOrEqual(600);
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

  it("the guide lines fold away with the box, as the covers open", () => {
    expect(cut.full.scaffoldOut).toEqual(cut.full.fold);
    expect(cut.full.scaffoldOut.start).toBeGreaterThanOrEqual(cut.full.still);
    expect(end(cut.full.scaffoldOut)).toBeLessThan(end(cut.full.open));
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
      `--boot-sweep-start:${css(boot.sweep.start)}`,
    );
    expect(choreographyCss).toContain(`--boot-stagger:${css(boot.stagger)}`);
    expect(choreographyCss.startsWith(":root{")).toBe(true);
  });

  it("sets the pace of each kind of birth", () => {
    expect(choreographyCss).toContain(
      `:root[data-boot="full"]{--boot-pace:${bootPace.full}}`,
    );
    expect(choreographyCss).toContain(
      `:root[data-boot="short"]{--boot-pace:${bootPace.short}}`,
    );
    expect(choreographyCss).toContain(
      `[data-reveal="born"]{--boot-pace:${bootPace.reveal}}`,
    );
  });

  it("writes the curves as linear() easing that ends at 1", () => {
    expect(choreographyCss).toMatch(/--ease-settle:linear\(0, [^)]*, 1\)/);
    expect(choreographyCss).toMatch(/--ease-glide:linear\(0, [^)]*, 1\)/);
  });
});
