import type { ReactNode } from "react";
import { bootAt } from "@/lib/choreography";
import { cn } from "@/lib/cn";

/**
 * Labelled facts as a description list: a small label and its value per
 * row, between hairlines (the T-012 data rows). Real data only. A long
 * value stands `below` its label, where it has the row's whole width.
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
  rows: readonly (readonly [string, ReactNode, "below"?])[];
  bootFrom?: number;
  className?: string;
}) {
  return (
    <dl
      data-boot-rows={bootFrom === undefined ? undefined : true}
      style={bootFrom === undefined ? undefined : bootAt(bootFrom)}
      className={cn("divide-y divide-line border-y border-line", className)}
    >
      {rows.map(([label, value, below], index) => (
        <div
          key={label}
          data-boot-row={bootFrom === undefined ? undefined : true}
          style={bootFrom === undefined ? undefined : bootAt(bootFrom + index)}
          className={cn(
            "grid gap-x-4 py-2.5",
            below ? "grid-cols-1 gap-y-1" : "grid-cols-[7.25rem_minmax(0,1fr)]",
          )}
        >
          <dt className="pt-[0.3em] type-micro text-steel">{label}</dt>
          <dd className="type-body text-bone">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
