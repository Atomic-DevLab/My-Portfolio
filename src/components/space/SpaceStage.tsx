"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { introSpace } from "@/lib/choreography";
import {
  prefersReducedMotion,
  useReducedMotionPreference,
} from "@/lib/motion-preference";
import { currentFile, onFile, onFlight, onStepBack } from "@/lib/space-store";
import type { SpaceContent } from "./screens";
import type { SpaceHandle } from "./stage";

/** How long the camera flies when no cut started the page (back, forward). */
const PLAIN_FLIGHT = 1.4;

/** Visitors who ask their browser to save data keep the drawn stills. */
const savesData = () =>
  (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    ?.saveData === true;

/** The scene console's slow motion stretches every cinematic time. */
const slowmo = () =>
  Number(document.documentElement.style.getPropertyValue("--slowmo")) || 1;

/** Where the intro is, in ms, or null when it is not playing. */
function introTime(): number | null {
  if (document.documentElement.dataset.intro !== "play") return null;
  const clock = document.querySelector(".intro-clock")?.getAnimations()[0];
  const time = clock?.currentTime;
  return typeof time === "number" ? time / slowmo() : 0;
}

/**
 * The space behind every page (D37): one room of floating screens that the
 * camera never leaves. It lives in the root layout, so it carries on while
 * pages change, and each page only tells it where its set should hang.
 *
 * On a session's first page it lights up behind the intro's box, and the
 * box folds into a flight to the page (choreography.ts, `introSpace`). If
 * it is not ready by then, and on every later load, the page's poster
 * stands in until the last screen is here; then the live space takes its
 * place, the same view in focus.
 *
 * It is an extra, in every sense:
 * - its code arrives after the page is usable, in its own download;
 * - it draws in a worker, so it never competes with the page's own work;
 * - until it is ready, and wherever it cannot run (no WebGL2, data saving,
 *   no JavaScript), the page's poster shows (Backdrop.tsx; space.css reads
 *   <html data-space>);
 * - it is hidden from screen readers and never holds content of its own.
 *
 * In reduced motion it is a still picture, one for each page.
 */
export function SpaceStage({ content }: { content: SpaceContent }) {
  const root = useRef<HTMLDivElement>(null);
  const space = useRef<SpaceHandle | null>(null);
  const pathname = usePathname();
  /** Where the camera is, or where it is flying to. */
  const heading = useRef(pathname);
  const first = useRef(true);
  const reduced = useReducedMotionPreference();

  useEffect(() => {
    const host = root.current;
    if (!host || savesData()) return;
    const html = document.documentElement;
    let closed = false;
    let watching = 0;
    /** Told to show itself, and then: really on the screen. */
    let asked = false;
    let shown = false;
    let chosen = false;
    /** Every screen and picture is in; and: it only waits for that. */
    let complete = false;
    let parked = false;

    const show = (waiting: boolean) => {
      asked = true;
      space.current?.show(waiting);
    };

    const fly = (seconds: number, form: number, words: boolean) =>
      space.current?.send({
        type: "go",
        path: heading.current,
        seconds,
        form,
        words,
      });

    /** From the moment the space is ready until it stands at the page. */
    const enter = () => {
      if (closed) return;
      const time = introTime();
      if (time === null) {
        // Skipped with the space on screen: fly in behind the finished page.
        if (asked) fly(PLAIN_FLIGHT, 0.1, true);
        else if (complete) show(false);
        else parked = true;
        return;
      }
      if (!asked && time >= introSpace.light && time < introSpace.latest)
        show(true);
      if (shown && !chosen && time >= introSpace.choose) {
        chosen = true;
        // New animations count from now; the page's birth counts from the
        // first paint. This is the difference (space.css, boot.css).
        const now = Math.round(time * slowmo());
        html.style.setProperty("--intro-chosen", `${now}ms`);
        html.dataset.introSpace = "";
      }
      if (chosen && time >= introSpace.fly.start) {
        fly(
          (introSpace.fly.duration / 1000) * slowmo(),
          (introSpace.gather / 1000) * slowmo(),
          false,
        );
        return;
      }
      watching = window.setTimeout(enter, 16);
    };

    const open = async () => {
      const { openSpace } = await import("./stage");
      if (closed) return;
      space.current = openSpace(host, content, {
        path: heading.current,
        still: prefersReducedMotion(),
        // Only scripts/space/build-posters.mjs sets this.
        skip: html.dataset.spaceSkip?.split(" "),
        onReady: enter,
        onComplete: () => {
          complete = true;
          if (parked) enter();
        },
        onShown: () => {
          shown = true;
          html.dataset.space = "on";
        },
        onFailed: () => {
          delete html.dataset.space;
          space.current?.close();
          space.current = null;
        },
      });
      const file = currentFile();
      if (file) space.current.send({ type: "file", path: file });
    };
    const idle =
      window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 200));
    idle(() => void open(), { timeout: 900 });

    const offFlight = onFlight(({ path, duration, gather }) => {
      heading.current = path;
      space.current?.go(path, duration / 1000, gather / 1000);
    });
    const offStep = onStepBack((on) =>
      space.current?.send({ type: "back", on }),
    );
    const offFile = onFile((path) =>
      space.current?.send({ type: "file", path }),
    );
    return () => {
      closed = true;
      clearTimeout(watching);
      offFlight();
      offStep();
      offFile();
      space.current?.close();
      space.current = null;
      delete html.dataset.space;
    };
  }, [content]);

  // A page has rendered. If no cut brought us here, fly there now; either
  // way the page's own slot is known from this moment.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (heading.current !== pathname) {
      heading.current = pathname;
      space.current?.go(pathname, PLAIN_FLIGHT, PLAIN_FLIGHT * 0.45, true);
    }
    const frame = requestAnimationFrame(() => space.current?.land());
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    space.current?.send({ type: "still", on: reduced });
  }, [reduced]);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="space hud-print-hidden pointer-events-none fixed inset-0 -z-10"
    />
  );
}
