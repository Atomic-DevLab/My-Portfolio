import type { ReactNode } from "react";
import { bootAt } from "@/lib/choreography";
import { cn } from "@/lib/cn";

/**
 * Labelled facts as a description list: a mono label and its value per
 * row, between hairlines (the T-012 data rows). Real data only.
 *
 * `bootFrom` joins the rows to the page birth's cascade (boot.css, D33):
 * each row draws its line, lit, then its text powers on, in turn,
 * starting at that place in the cascade (--bi).
 */
export function DataRows({
  rows,
  bootFrom,
  className,
}: {
  rows: readonly (readonly [string, ReactNode])[];
  bootFrom?: number;
  className?: string;
}) {
  return (
    <dl
      data-boot-rows={bootFrom === undefined ? undefined : true}
      style={bootFrom === undefined ? undefined : bootAt(bootFrom)}
      className={cn("divide-y divide-line border-y border-line", className)}
    >
      {rows.map(([label, value], index) => (
        <div
          key={label}
          data-boot-row={bootFrom === undefined ? undefined : true}
          style={bootFrom === undefined ? undefined : bootAt(bootFrom + index)}
          className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 py-2.5"
        >
          <dt className="pt-[0.3em] type-micro text-steel">{label}</dt>
          <dd className="type-body text-bone">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
