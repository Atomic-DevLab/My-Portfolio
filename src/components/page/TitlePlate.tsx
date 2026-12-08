import type { CSSProperties } from "react";
import { DotMatrix } from "@/components/frames/Marks";
import { Outline } from "@/components/frames/Outline";
import { BrandMark } from "@/components/hud/BrandMark";
import { SliceText } from "@/components/motion/SliceText";
import { Label } from "@/components/ui/Label";

export type TitlePlateProps = {
  /** Bracket label parts: real metadata, e.g. ["Archive", "03 files"]. */
  label: readonly string[];
  /** Decode the label's first part (one label per page, D23). */
  decode?: boolean;
  /** The page's h1, in plain English. */
  title: string;
  /** The page or file number on the bone plate, e.g. "007". */
  number: string;
  lead?: string;
};

/**
 * Every page's header (D26), after the T-012 sheet header: a hairline
 * title box holding the label and the h1, and a bone plate with the page
 * number and the mark. On wide screens the box's end and the plate's edge
 * slant in parallel (src/app/hud.css). The plate is decoration.
 * In the page assembly (D31) it is a plane of its own: it hangs in depth
 * above the page as it forms, the box builds itself, the title locks in,
 * the plate slides in, then it swings flat (boot.css).
 */
export function TitlePlate({
  label,
  decode = false,
  title,
  number,
  lead,
}: TitlePlateProps) {
  return (
    <div data-title-plate data-form-plane="top" className="title-plate">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto]">
        <Outline
          data-boot-frame
          cuts={{ bl: 10 }}
          fill="panel"
          className="title-plate-box flex flex-col justify-center gap-3 px-panel py-5"
        >
          <div data-boot-flick>
            <Label parts={label} decode={decode} />
          </div>
          <SliceText text={title} className="type-title" />
        </Outline>
        <div
          aria-hidden="true"
          className="title-plate-plate mt-2 ml-auto flex items-center gap-4 bg-bone pr-5 text-void lg:mt-0"
        >
          <span className="flex items-center gap-2">
            <svg
              viewBox="0 0 10 6"
              className="h-1.5 w-2.5 fill-none stroke-current"
              focusable="false"
            >
              <path d="M1 5l4-4 4 4" strokeWidth={1.5} />
            </svg>
            <span className="border border-void px-2 py-1 type-control">
              {number}
            </span>
          </span>
          <span className="h-7 w-px bg-void/40" />
          <BrandMark inverse />
          <DotMatrix cols={4} rows={3} gap={5} className="text-void/50" />
        </div>
      </div>
      {lead && (
        <p
          data-boot-scan
          style={{ "--bi": 2 } as CSSProperties}
          className="mt-block max-w-prose type-lead text-steel"
        >
          {lead}
        </p>
      )}
    </div>
  );
}
