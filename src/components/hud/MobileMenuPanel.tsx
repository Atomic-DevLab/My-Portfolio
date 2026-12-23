"use client";

import { Outline } from "@/components/frames/Outline";
import { chamfer } from "@/components/frames/tokens";
import { MotionToggle } from "@/components/motion/MotionToggle";
import { Button } from "@/components/ui/Button";
import { NavLinks } from "./NavLinks";

type MobileMenuPanelProps = {
  titleId: string;
  /** Heading level: h2 inside the dialog, h3 when previewed in the lab. */
  as?: "h2" | "h3";
  onClose?: () => void;
};

/**
 * The contents of the mobile menu: a pane of glass with the title and Close
 * where the Menu button was, and the links at the bottom, within a thumb's
 * reach. The room between them shows the space behind it (space.css).
 */
export function MobileMenuPanel({
  titleId,
  as: Heading = "h2",
  onClose,
}: MobileMenuPanelProps) {
  return (
    <Outline
      cuts={{ tl: chamfer.lg, br: chamfer.lg }}
      tone="steel"
      heavy="top foot"
      className="flex min-h-full flex-col px-5 pt-5 pb-4"
    >
      <div className="flex items-center justify-between gap-4">
        <Heading id={titleId} className="type-subheading">
          Menu
        </Heading>
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>
      <nav aria-label="Menu" className="mt-auto pt-10">
        <NavLinks variant="menu" onNavigate={onClose} />
      </nav>
      <MotionToggle className="mt-3 self-start" />
    </Outline>
  );
}
