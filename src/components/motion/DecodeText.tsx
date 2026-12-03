"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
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
 * never the glyphs. Use it on monospace text only, so every glyph has the
 * same width and nothing around it moves. Reduced motion shows the final
 * text immediately.
 */
export function DecodeText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotionPreference();
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (!inView || reduced) return;
    const total = Math.round(decode.duration * decode.fps);
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      if (step >= total) {
        window.clearInterval(timer);
        setShown(text);
        return;
      }
      setShown(scramble(text, Math.floor((step / total) * text.length)));
    }, 1000 / decode.fps);
    return () => window.clearInterval(timer);
  }, [inView, reduced, text]);

  return (
    <span ref={ref}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}
