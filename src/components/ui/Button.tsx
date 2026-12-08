import Link, { type LinkProps } from "next/link";
import type {
  ButtonHTMLAttributes,
  CSSProperties,
  MouseEventHandler,
  ReactNode,
} from "react";
import { CornerBrackets } from "@/components/frames/CornerBrackets";
import { ChamferSurface } from "@/components/frames/ChamferSurface";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline";

/*
  Control layer (CLAUDE.md Motion, Emil Kowalski skills): feedback is fast
  and ease-out, the press scales to 0.97, and hover styles only apply on
  devices that can hover (Tailwind v4's hover variant checks that).

  D26: the primary action is a filled red plate with a cut corner, as on
  the КИБЕРСИСТЕМ site, in signal-deep so the bone label reads at 4.9:1.
  Hover lifts it to signal red and inverts the label to void (4.7:1; bone
  on signal red would be only 3.6:1). The outline variant is a crisp
  CSS-border box. Brackets mark keyboard focus only.
*/
const base =
  "group relative isolate inline-flex min-h-11 items-center justify-center px-6 type-control whitespace-nowrap no-underline select-none focus-visible:outline-hidden motion-safe:transition-[transform,color,border-color] motion-safe:duration-(--duration-control) motion-safe:ease-out-strong motion-safe:active:scale-[0.97]";

const variants: Record<Variant, string> = {
  primary: "text-bone hover:text-void",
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
        <>
          <ChamferSurface
            size="md"
            corners={["tl", "br"]}
            fill="accent-deep"
            className="-z-10"
          />
          <ChamferSurface
            size="md"
            corners={["tl", "br"]}
            fill="accent"
            className="-z-10 opacity-0 group-hover:opacity-100 motion-safe:transition-opacity motion-safe:duration-(--duration-control)"
          />
        </>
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
  /** For the page boot's cascade place (--bi). */
  style?: CSSProperties;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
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
