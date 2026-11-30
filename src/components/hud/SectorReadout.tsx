"use client";

import { usePathname } from "next/navigation";
import { sectorFor } from "@/content/site";
import { cn } from "@/lib/cn";

/** System voice: the in-world sector of the current route. Decoration only. */
export function SectorReadout({ className }: { className?: string }) {
  const pathname = usePathname();
  return (
    <p aria-hidden="true" className={cn("type-micro text-steel", className)}>
      Sector {"//"} {sectorFor(pathname)}
    </p>
  );
}
