"use client";

import { useSyncExternalStore } from "react";
import {
  contrastRatio,
  contrastRequirement,
  parseRgb,
  type ContrastUse,
} from "@/lib/contrast";

// Reads the real computed color of a token from the page, so the lab checks
// the CSS that actually ships instead of a copy of its values.
let probe: HTMLSpanElement | null = null;

function readToken(token: string) {
  if (!probe) {
    probe = document.createElement("span");
    probe.hidden = true;
    document.body.append(probe);
  }
  probe.style.color = `var(--color-${token})`;
  return parseRgb(getComputedStyle(probe).color);
}

function subscribe() {
  return () => {};
}

type ContrastReadoutProps = {
  token: string;
  use: ContrastUse;
};

export function ContrastReadout({ token, use }: ContrastReadoutProps) {
  const ratio = useSyncExternalStore(
    subscribe,
    () => {
      const color = readToken(token);
      const base = readToken("void");
      if (!color || !base) return null;
      return Math.round(contrastRatio(color, base) * 100) / 100;
    },
    () => null,
  );

  const required = contrastRequirement[use];

  if (ratio === null) {
    return <span className="type-micro text-steel">Measuring</span>;
  }

  if (required === 0) {
    return (
      <span className="type-micro text-steel">
        {ratio.toFixed(2)}:1 on void. Decorative only
      </span>
    );
  }

  const passes = ratio >= required;
  return (
    <span className="type-micro text-steel">
      {ratio.toFixed(2)}:1 on void. Needs {required}:1.{" "}
      <strong className={passes ? "text-bone" : "text-hazard"}>
        {passes ? "Pass" : "Fail"}
      </strong>
    </span>
  );
}
