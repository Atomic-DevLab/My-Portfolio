"use client";

import { useCallback, useState } from "react";

export type Size = { width: number; height: number };

function sameSize(a: Size | null, b: Size) {
  return a !== null && a.width === b.width && a.height === b.height;
}

/**
 * The border-box size, ignoring CSS transforms (unlike
 * getBoundingClientRect), so a scale animation during mount cannot distort
 * it. With box-sizing: border-box the computed width is the border box.
 */
function measure(node: Element): Size | null {
  const style = getComputedStyle(node);
  const width = parseFloat(style.width);
  const height = parseFloat(style.height);
  if (Number.isFinite(width) && Number.isFinite(height)) {
    return { width, height };
  }
  return node instanceof HTMLElement
    ? { width: node.offsetWidth, height: node.offsetHeight }
    : null;
}

/**
 * Measures an element's border box and keeps it up to date as it resizes.
 *
 * Returns a callback ref and the size, which is null until the element is
 * in the page. The first measurement happens as soon as React attaches the
 * element: a state update at that moment re-renders before the browser
 * paints, so whatever is drawn from the size is there on the first paint,
 * with no flash. A ResizeObserver handles every later change. React 19
 * lets a callback ref return a cleanup function, which disconnects it.
 */
export function useElementSize<T extends Element>() {
  const [size, setSize] = useState<Size | null>(null);

  const ref = useCallback((node: T | null) => {
    if (!node) return;
    const initial = measure(node);
    if (initial) {
      setSize((previous) => (sameSize(previous, initial) ? previous : initial));
    }
    const observer = new ResizeObserver(([entry]) => {
      const box = entry.borderBoxSize?.[0];
      const next = box
        ? { width: box.inlineSize, height: box.blockSize }
        : { width: entry.contentRect.width, height: entry.contentRect.height };
      // Skip identical sizes so a resize loop can never start.
      setSize((previous) => (sameSize(previous, next) ? previous : next));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return [ref, size] as const;
}
