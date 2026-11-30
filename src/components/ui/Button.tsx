import Link, { type LinkProps } from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { CornerBrackets } from "@/components/frames/CornerBrackets";
import { ChamferSurface } from "@/components/frames/ChamferSurface";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline";

/*
  Control layer (CLAUDE.md Motion, Emil Kowalski skills): feedback is fast
  and ease-out. The press scales to 0.97. Hover styles only apply on
  devices that can hover (Tailwind v4's hover variant checks that).
  Everything that moves is behind motion-safe.
*/
const base =
  "group relative isolate inline-flex min-h-11 items-center justify-center gap-3 px-6 type-control no-underline select-none focus-visible:outline-hidden motion-safe:transition-transform motion-safe:duration-(--duration-control) motion-safe:ease-out-strong motion-safe:active:scale-[0.97]";

const text: Record<Variant, string> = {
  primary: "text-void",
  outline: "text-bone",
};

const tab: Record<Variant, string> = {
  primary: "bg-bone",
  outline:
    "bg-line-strong group-hover:bg-bone group-focus-visible:bg-bone motion-safe:transition-colors motion-safe:duration-(--duration-control)",
};

function ButtonFace({
  variant,
  children,
}: {
  variant: Variant;
  children: ReactNode;
}) {
  return (
    <>
      {variant === "primary" ? (
        <ChamferSurface size="sm" fill="bone" className="-z-10" />
      ) : (
        <ChamferSurface
          size="sm"
          fill="void"
          line="line-strong"
          interactive
          className="-z-10"
        />
      )}
      {/* The side tab from the cyberpunk.net buttons. */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-1/2 -left-1.5 h-3 w-0.5 -translate-y-1/2",
          tab[variant],
        )}
      />
      {/* Target lock: appears on hover and on keyboard focus. */}
      <CornerBrackets
        size={8}
        offset={6}
        className="text-bone opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:transition-opacity motion-safe:duration-(--duration-control) motion-safe:ease-out-strong"
      />
      {/* Block span so a future text-box trim reaches the label itself. */}
      <span className="block">{children}</span>
    </>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

/** An action. For navigation, use ButtonLink. */
export function Button({
  variant = "primary",
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        base,
        text[variant],
        "disabled:pointer-events-none disabled:opacity-40",
        className,
      )}
      {...props}
    >
      <ButtonFace variant={variant}>{children}</ButtonFace>
    </button>
  );
}

type ButtonLinkProps = LinkProps & {
  variant?: Variant;
  className?: string;
  children: ReactNode;
};

/** Navigation that looks like a button. A real link, not a button. */
export function ButtonLink({
  variant = "primary",
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={cn(base, text[variant], className)} {...props}>
      <ButtonFace variant={variant}>{children}</ButtonFace>
    </Link>
  );
}
