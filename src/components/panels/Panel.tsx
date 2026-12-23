import type { ReactNode } from "react";
import { DotMatrix } from "@/components/frames/Marks";
import { Outline, type OutlineProps } from "@/components/frames/Outline";
import { cn } from "@/lib/cn";

type PanelProps = Omit<OutlineProps, "fill"> & {
  /** A T-012 corner detail: a filled triangle, or a `::` dot cluster. */
  corner?: "triangle" | "dots" | "none";
  /** A short bar standing off one side (T-012). */
  tick?: "left" | "right" | "none";
  /** Real data on a small bone tab sitting on the top edge, e.g. "■ MA-007". */
  tab?: string;
  fill?: OutlineProps["fill"];
  children?: ReactNode;
};

/**
 * A text box from the T-012 sheet: a panel with cut corners, a heavy bar
 * on its top edge (the INTEL panel of the Subject 25 sheet) and,
 * optionally, a corner triangle, a dot cluster, a side tick or a data tab.
 * The details are decoration, hidden from screen readers.
 */
export function Panel({
  corner = "none",
  tick = "none",
  tab,
  cuts = { br: 14 },
  fill = "panel",
  tone = "steel",
  heavy = tab ? undefined : "top",
  className,
  children,
  ...outline
}: PanelProps) {
  return (
    <Outline
      cuts={cuts}
      fill={fill}
      tone={tone}
      heavy={heavy}
      className={cn("p-panel", tab && "mt-4", className)}
      {...outline}
    >
      {tab && (
        <span
          aria-hidden="true"
          className="absolute -top-[18px] left-5 bg-bone px-2 pt-0.5 pb-px type-micro text-void [clip-path:polygon(0_0,calc(100%-6px)_0,100%_6px,100%_100%,0_100%)]"
        >
          {tab}
        </span>
      )}
      {corner === "triangle" && (
        <span
          aria-hidden="true"
          className="absolute top-[3px] right-[3px] size-2.5 bg-bone [clip-path:polygon(0_0,100%_0,100%_100%)]"
        />
      )}
      {corner === "dots" && (
        <DotMatrix
          cols={2}
          rows={2}
          gap={4}
          className="absolute top-3 right-3 text-bone"
        />
      )}
      {tick !== "none" && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-6 h-10 w-[3px] bg-bone",
            tick === "right" ? "-right-[7px]" : "-left-[7px]",
          )}
        />
      )}
      {children}
    </Outline>
  );
}
