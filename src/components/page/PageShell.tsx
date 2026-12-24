import type { ReactNode } from "react";
import { Scene } from "@/components/motion/Scene";
import { cn } from "@/lib/cn";
import type { Project } from "@/lib/types";
import { Backdrop } from "./Backdrop";
import { CtaDivider, NextSteps, type CtaProps } from "./CtaDivider";
import type { PageHeadProps } from "./PageHead";
import { Stage } from "./Stage";

/**
 * The one page template (D26, D42). Every page.tsx renders its content
 * inside it, so every page is built the same way:
 *
 *   backdrop → stage (title, opening, object) → sections → what comes next
 *
 * It renders <Scene>, so navigating to the page plays the scene cut (D24).
 * Home passes no plate: its hero is its stage, and it ends with the call to
 * action across the whole page. The others end with a short list.
 */
export function PageShell({
  path,
  plate,
  opening,
  inside,
  cta,
  next,
  as: Tag = "div",
  className,
  children,
}: {
  /** The page's own address: which view of the space stands behind it. */
  path: string;
  plate?: PageHeadProps;
  /** What stands on the stage, under the title; and in its ring. */
  opening?: ReactNode;
  inside?: ReactNode;
  cta?: CtaProps;
  /** A file's page: the file after it. */
  next?: Project;
  as?: "div" | "article";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Scene>
      <Backdrop path={path} />
      <Tag className={className}>
        {plate && (
          <Stage path={path} plate={plate} inside={inside}>
            {opening}
          </Stage>
        )}
        {children && (
          <div
            data-page-body
            data-space-text={plate ? "sections" : undefined}
            className={cn("space-y-section", plate && "mt-section")}
          >
            {children}
          </div>
        )}
      </Tag>
      {cta &&
        (plate ? (
          <NextSteps cta={cta} next={next} className="mt-section" />
        ) : (
          <CtaDivider {...cta} className="mt-section" />
        ))}
    </Scene>
  );
}
