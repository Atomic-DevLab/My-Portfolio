"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

const never = () => () => {};

/** The current route, as the edge rail's readout: real data, system voice. */
export function RouteReadout({ className }: { className?: string }) {
  const pathname = usePathname();
  // The 404 page is built once, for every address there is, so its HTML
  // cannot name the one it is read at. The browser fills it in.
  const inBrowser = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  return (
    <span className={className}>LOC // {inBrowser ? pathname : "..."}</span>
  );
}
