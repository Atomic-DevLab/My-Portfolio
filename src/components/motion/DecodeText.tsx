"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useIntroDone } from "@/lib/intro-gate";
import { decode } from "@/lib/motion";
import { useReducedMotionPreference } from "@/lib/motion-preference";

function scramble(text: string, resolved: number) {
  return text
    .split("")
    .map((char, index) =>
      index < resolved || !/[A-Za-z0-9]/.test(char)
        ? char
        : decode.glyphs[Math.floor(Math.random() * decode.glyphs.length)],
    )
    .join("");
}

/**
 * Text that decodes from random glyphs, left to right, when it first comes
 * into view. One label per page at most (D20).
 *
 * The real text is always in the page: screen readers read the hidden copy,
 * never the glyphs. Letters are not equally wide, so every random glyph
 * stands in the place of the real one, which keeps its width while it is
 * out of sight: nothing around the text moves. It never wraps, so keep it
 * short. Reduced motion shows the final text immediately.
 *
 * It plays once per page. Next.js keeps visited pages mounted but hidden
 * and re-runs their effects when they show again (D16), so `played`
 * remembers that the decode already ran. If the page is hidden mid-decode,
 * the cleanup puts the final text back.
 */
export function DecodeText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const played = useRef(false);
  const inView = useInView(ref, { once: true });
  const introDone = useIntroDone();
  const reduced = useReducedMotionPreference();
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (!inView || !introDone || reduced || played.current) return;
    const total = Math.round(decode.duration * decode.fps);
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      if (step >= total) {
        played.current = true;
        window.clearInterval(timer);
        setShown(text);
        return;
      }
      setShown(scramble(text, Math.floor((step / total) * text.length)));
    }, 1000 / decode.fps);
    return () => {
      window.clearInterval(timer);
      setShown(text);
    };
  }, [inView, introDone, reduced, text]);

  return (
    <span ref={ref}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="whitespace-nowrap">
        {text.split("").map((char, index) => {
          // Alone in a box a space would have no width.
          if (char === " ") return char;
          const done = shown[index] === char;
          return (
            <span key={index} className="relative inline-block">
              <span className={done ? undefined : "invisible"}>{char}</span>
              {!done && (
                <span className="absolute inset-0 flex justify-center">
                  {shown[index]}
                </span>
              )}
            </span>
          );
        })}
      </span>
    </span>
  );
}
