"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/content/site";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

// Checks every 15 s; React only re-renders when the minute changes, because
// the snapshot is the formatted string.
function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 15_000);
  return () => window.clearInterval(timer);
}

const now = () => clock.format(new Date());

// The page is static HTML, built long before anyone reads it, so the
// server can't know the time: it sends a blank readout, and the browser
// fills it in as soon as the page starts.
const unknown = () => "--:--";

/**
 * The owner's local time (D26), a real readout, updated every minute.
 * `zone`: with the time zone after it, unless a label beside it says it.
 */
export function LocalTime({
  className,
  zone = true,
}: {
  className?: string;
  zone?: boolean;
}) {
  const time = useSyncExternalStore(subscribe, now, unknown);
  return (
    <span className={className}>
      <time>{time}</time>
      {zone && ` ${site.timeZoneLabel}`}
    </span>
  );
}
