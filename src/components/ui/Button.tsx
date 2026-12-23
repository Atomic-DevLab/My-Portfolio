import Link, { type LinkProps } from "next/link";
import type {
  ButtonHTMLAttributes,
  CSSProperties,
  MouseEventHandler,
  ReactNode,
} from "react";
import { ChamferSurface } from "@/components/frames/ChamferSurface";
import { CornerBrackets } from "@/components/frames/CornerBrackets";
import { OutlineArt, outlineVars } from "@/components/frames/Outline";
import { chamfer } from "@/components/frames/tokens";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline";

/*
  Control layer (CLAUDE.md Motion, Emil Kowalski skills): feedback is fast
  and ease-out, the press scales to 0.97, and hover styles only apply on
  devices that can hover (Tailwind v4's hover variant checks that).

  D32 (2026-12-08): the owner found the filled red plate too much red. The
  buttons are now panels, after the numbered slabs in the "Three FUIs"
  reference: a chamfered plate with a crisp hairline frame (the Outline's
  own parts: CSS-border edges and one-device-pixel diagonals), an optional
  index ("01") and the label.
  - primary: a raised plate in a steel frame (a step brighter than the
    outline's, so the main action reads first) and one small red square,
    the signal. On
    hover a bone fill wipes in from the left and the label inverts to void
    (contrast well above 7:1 both ways).
  - outline: the frame on a pane of dark glass, so the space passes behind
    its label. On hover the frame turns bone.
  Brackets mark keyboard focus; the pointer gets the target lock
  (TargetLock).
*/
const CUT = chamfer.md;
const cuts = { tl: CUT, br: CUT };

const base =
  "group hud-outline relative isolate inline-flex min-h-11 items-center justify-center gap-3 px-6 type-control whitespace-nowrap no-underline select-none focus-visible:outline-hidden max-[22.4rem]:px-4 max-[22.4rem]:[--tracking-control:0.02em] motion-safe:transition-[transform,color] motion-safe:duration-(--duration-control) motion-safe:ease-out-strong motion-safe:active:scale-[0.97]";

const variants: Record<Variant, string> = {
  primary: "text-bone hover:text-void",
  outline: "text-bone",
};

function ButtonFace({
  variant,
  index,
  children,
}: {
  variant: Variant;
  index?: string;
  children: ReactNode;
}) {
  return (
    <>
      <OutlineArt
        tone="inherit"
        fill={variant === "primary" ? "panel-raised" : "glass"}
        className={cn(
          variant === "primary" ? "text-steel" : "text-line-strong",
          "group-hover:text-bone group-focus-visible:text-bone motion-safe:transition-colors motion-safe:duration-(--duration-control)",
        )}
      />
      {variant === "primary" && (
        <ChamferSurface
          size="md"
          fill="bone"
          className="z-[-1] origin-left scale-x-0 group-hover:scale-x-100 motion-safe:transition-transform motion-safe:duration-(--duration-control) motion-safe:ease-out-strong"
        />
      )}
      <CornerBrackets
        size={6}
        offset={5}
        className="text-bone opacity-0 group-focus-visible:opacity-100"
      />
      {variant === "primary" && (
        <span aria-hidden="true" className="size-[5px] shrink-0 bg-accent" />
      )}
      {index && (
        <span
          aria-hidden="true"
          className={cn(
            "type-label text-steel",
            variant === "primary" &&
              "group-hover:text-void/60 motion-safe:transition-colors motion-safe:duration-(--duration-control)",
          )}
        >
          {index}
        </span>
      )}
      {/* Block span so a future text-box trim reaches the label itself. */}
      <span className="block">{children}</span>
    </>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  /** Its place among the actions, e.g. "01": the system voice, not read aloud. */
  index?: string;
};

/** An action. For navigation, use ButtonLink. */
export function Button({
  variant = "primary",
  index,
  type = "button",
  className,
  style,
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
      style={{ ...outlineVars(cuts), ...style }}
      {...props}
    >
      <ButtonFace variant={variant} index={index}>
        {children}
      </ButtonFace>
    </button>
  );
}

type ButtonLinkProps = LinkProps & {
  variant?: Variant;
  /** Its place among the actions, e.g. "01": the system voice, not read aloud. */
  index?: string;
  className?: string;
  /** For the page boot's cascade place (--bi). */
  style?: CSSProperties;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  children: ReactNode;
};

/** Navigation that looks like a button. A real link, not a button. */
export function ButtonLink({
  variant = "primary",
  index,
  className,
  style,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={cn(base, variants[variant], className)}
      style={{ ...outlineVars(cuts), ...style }}
      {...props}
    >
      <ButtonFace variant={variant} index={index}>
        {children}
      </ButtonFace>
    </Link>
  );
}
