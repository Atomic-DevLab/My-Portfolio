import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Labelled facts as a description list: a mono label and its value per
 * row, between hairlines (the T-012 data rows). Real data only.
 */
export function DataRows({
  rows,
  className,
}: {
  rows: readonly (readonly [string, ReactNode])[];
  className?: string;
}) {
  return (
    <dl className={cn("divide-y divide-line border-y border-line", className)}>
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 py-2.5"
        >
          <dt className="pt-[0.3em] type-micro text-steel">{label}</dt>
          <dd className="type-body text-bone">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
