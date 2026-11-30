import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ChamferSurface, type ChamferSurfaceProps } from "./ChamferSurface";

type ChamferProps = Omit<ChamferSurfaceProps, "className" | "interactive"> & {
  as?: "div" | "section" | "article" | "aside" | "span";
  className?: string;
  children?: ReactNode;
};

/**
 * A box with a chamfered background (Tier 1). The content is never clipped.
 * `isolate` keeps the background layer behind the content without it
 * slipping behind the page.
 */
export function Chamfer({
  as: Tag = "div",
  className,
  children,
  ...surface
}: ChamferProps) {
  return (
    <Tag className={cn("relative isolate", className)}>
      <ChamferSurface {...surface} className="-z-10" />
      {children}
    </Tag>
  );
}
