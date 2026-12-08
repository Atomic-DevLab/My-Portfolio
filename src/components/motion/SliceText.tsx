import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

type SliceTextProps = {
  text: string;
  as?: "h1" | "h2" | "p" | "span";
  /** The overlay's boxes (intro, cut): their own timing, not the page's. */
  overlay?: boolean;
  id?: string;
  className?: string;
  style?: CSSProperties;
};

/**
 * A heading that locks in as the page is born (D31): two copies of its
 * text, each masked to alternate horizontal bands, slide in from opposite
 * sides, jitter in a few hard steps and lock, then the real text takes
 * over (boot.css). It never types on.
 *
 * The copies are pseudo-elements reading `data-text`, with an empty
 * alternative text, so assistive technology reads the heading once. The
 * real text sits in its own block child, so it can be hidden while the
 * copies move, with opacity, on the compositor. At rest the copies are
 * invisible and the heading is plain text. A Server Component: no
 * JavaScript.
 */
export function SliceText({
  text,
  as: Tag = "h1",
  overlay = false,
  className,
  ...rest
}: SliceTextProps) {
  return (
    <Tag
      data-boot-slice={overlay ? undefined : ""}
      data-text={text}
      className={cn(overlay && "boot-slice", className)}
      {...rest}
    >
      <span data-slice-body="" className="block">
        {text}
      </span>
    </Tag>
  );
}
