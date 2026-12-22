import type { ReactNode } from "react";
import { Scene } from "@/components/motion/Scene";
import { cn } from "@/lib/cn";
import { Backdrop } from "./Backdrop";
import { CtaDivider, type CtaProps } from "./CtaDivider";
import { PageHead, type PageHeadProps } from "./PageHead";

/**
 * The one page template (D26, D38). Every page.tsx renders its content
 * inside it, so every page is built the same way:
 *
 *   backdrop → page head → sections (one spacing rhythm) → call to action
 *
 * It renders <Scene>, so navigating to the page plays the scene cut (D24).
 * Home passes no plate: its hero replaces the head.
 */
export function PageShell({
  path,
  plate,
  cta,
  as: Tag = "div",
  className,
  children,
}: {
  /** The page's own address: which view of the space stands behind it. */
  path: string;
  plate?: PageHeadProps;
  cta?: CtaProps;
  as?: "div" | "article";
  className?: string;
  children: ReactNode;
}) {
  return (
    <Scene>
      <Backdrop path={path} />
      <Tag className={className}>
        {plate && <PageHead {...plate} />}
        <div
          data-page-body
          data-space-text={plate ? "sections" : undefined}
          className={cn("space-y-section", plate && "mt-section")}
        >
          {children}
        </div>
      </Tag>
      {cta && <CtaDivider {...cta} className="mt-section" />}
    </Scene>
  );
}
