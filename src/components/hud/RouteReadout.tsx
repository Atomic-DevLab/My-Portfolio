"use client";

import { usePathname } from "next/navigation";

/** The current route, as the edge rail's readout: real data, system voice. */
export function RouteReadout({ className }: { className?: string }) {
  const pathname = usePathname();
  return <span className={className}>LOC // {pathname}</span>;
}
