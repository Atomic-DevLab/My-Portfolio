import Link, { type LinkProps } from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { CornerBrackets } from "@/components/frames/CornerBrackets";
import { ChamferSurface } from "@/components/frames/ChamferSurface";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline";

/*
  Control layer (CLAUDE.md Motion, Emil Kowalski skills): feedback is fast
  and ease-out, the press scales to 0.97, and hover styles only apply on
  devices that can hover (Tailwind v4's hover variant checks that).

  Restraint (D20): no side tabs, no brackets on hover. Brackets mark
  keyboard focus only. The outline is a CSS border, which browsers snap to
  whole device pixels, so it stays crisp at 125% scaling.
*/
const base =
  "group relative isolate inline-flex min-h-11 items-center justify-center px-6 type-control no-underline select-none focus-visible:outline-hidden motion-safe:transition-[transform,color,border-color] motion-safe:duration-(--duration-control) motion-safe:ease-out-strong motion-safe:active:scale-[0.97]";

const variants: Record<Variant, string> = {
  primary: "text-void",
  outline:
    "border border-line-strong text-bone hover:border-bone focus-visible:border-bone",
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
      {variant === "primary" && (
        <ChamferSurface
          size="sm"
          corners={["br"]}
          fill="bone"
          className="-z-10"
        />
      )}
      <CornerBrackets
        size={6}
        offset={5}
        className="text-bone opacity-0 group-focus-visible:opacity-100"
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
        variants[variant],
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
    <Link className={cn(base, variants[variant], className)} {...props}>
      <ButtonFace variant={variant}>{children}</ButtonFace>
    </Link>
  );
}
