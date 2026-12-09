"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * A region whose ambient loops run only while it is on screen (CLAUDE.md
 * Motion rule 5). It marks itself data-ambient="on" or "off"; the loops'
 * CSS (boot.css) runs only under "on". The browser already pauses
 * animations in a hidden tab. Decoration, so hidden from screen readers.
 */
export function AmbientRegion({
  className,
  children,
  ...data
}: {
  className?: string;
  children: ReactNode;
} & { [key: `data-${string}`]: string | boolean | undefined }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      node.dataset.ambient = entry.isIntersecting ? "on" : "off";
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className={className} {...data}>
      {children}
    </div>
  );
}
