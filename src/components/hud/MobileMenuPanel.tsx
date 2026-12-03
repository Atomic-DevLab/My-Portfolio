"use client";

import { Frame } from "@/components/frames/Frame";
import type { FrameShape } from "@/components/frames/geometry";
import { chamfer } from "@/components/frames/tokens";
import { MotionToggle } from "@/components/motion/MotionToggle";
import { Button } from "@/components/ui/Button";
import { NavLinks } from "./NavLinks";

const panelShape: FrameShape = {
  cuts: { tl: chamfer.lg, br: chamfer.lg },
};

type MobileMenuPanelProps = {
  titleId: string;
  /** Heading level: h2 inside the dialog, h3 when previewed in the lab. */
  as?: "h2" | "h3";
  onClose?: () => void;
};

/** The contents of the mobile menu: large links in a quiet hairline frame. */
export function MobileMenuPanel({
  titleId,
  as: Heading = "h2",
  onClose,
}: MobileMenuPanelProps) {
  return (
    <Frame
      shape={panelShape}
      className="flex min-h-full flex-col px-6 pt-5 pb-8"
    >
      <div className="flex items-center justify-between gap-4">
        <Heading id={titleId} className="type-subheading">
          Menu
        </Heading>
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>
      <nav aria-label="Menu" className="mt-14">
        <NavLinks variant="menu" onNavigate={onClose} />
      </nav>
      <MotionToggle className="mt-auto self-start pt-12" />
    </Frame>
  );
}
