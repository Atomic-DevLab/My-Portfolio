import type { ReactNode } from "react";
import { Scene } from "@/components/motion/Scene";
import { cn } from "@/lib/cn";
import { Backdrop } from "./Backdrop";
import { CtaDivider, type CtaProps } from "./CtaDivider";
import { TitlePlate, type TitlePlateProps } from "./TitlePlate";

/**
 * The one page template (D26). Every page.tsx renders its content inside
 * it, so every page is built the same way:
 *
 *   backdrop → title plate → sections (one spacing rhythm) → call to action
 *
 * It renders <Scene>, so navigating to the page plays the scene cut (D24).
 * Home passes no plate: its hero replaces it.
 */
export function PageShell({
  backdrop,
  plate,
  cta,
  as: Tag = "div",
  className,
  children,
}: {
  /** The giant outlined word behind the first screen. */
  backdrop: string;
  plate?: TitlePlateProps;
  cta?: CtaProps;
  as?: "div" | "article";
  className?: string;
  children: ReactNode;
}) {
  return (
    <Scene>
      <Backdrop word={backdrop} />
      <Tag className={className}>
        {plate && <TitlePlate {...plate} />}
        <div
          data-page-body
          className={cn("space-y-section", plate && "mt-section")}
        >
          {children}
        </div>
      </Tag>
      {cta && <CtaDivider {...cta} className="mt-section" />}
    </Scene>
  );
}
