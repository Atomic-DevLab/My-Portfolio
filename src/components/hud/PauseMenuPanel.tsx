"use client";

import { Frame } from "@/components/frames/Frame";
import type { FrameShape } from "@/components/frames/geometry";
import { Button } from "@/components/ui/Button";
import { site } from "@/content/site";
import { NavLinks } from "./NavLinks";

const panelShape: FrameShape = {
  cuts: { tl: 24, br: 24 },
  bars: [
    { edge: "top", offset: 24, length: 96 },
    { edge: "bottom", align: "end", offset: 24, length: 96 },
  ],
};

type PauseMenuPanelProps = {
  titleId: string;
  /** Heading level: h2 inside the dialog, h3 when previewed in the lab. */
  as?: "h2" | "h3";
  onClose?: () => void;
};

/** The contents of the pause menu, framed like a game's pause screen. */
export function PauseMenuPanel({
  titleId,
  as: Heading = "h2",
  onClose,
}: PauseMenuPanelProps) {
  return (
    <Frame
      shape={panelShape}
      className="flex min-h-full flex-col px-6 pt-5 pb-6"
    >
      <div className="flex items-center justify-between gap-4">
        <p aria-hidden="true" className="type-micro text-steel">
          System {"//"} Paused
        </p>
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>
      <Heading id={titleId} className="mt-12 type-heading">
        Menu
      </Heading>
      <nav aria-label="Menu" className="mt-8">
        <NavLinks variant="menu" onNavigate={onClose} />
      </nav>
      <p aria-hidden="true" className="mt-auto pt-12 type-micro text-ghost">
        &gt; Link stable {"//"} Operator {site.shortName}
      </p>
    </Frame>
  );
}
