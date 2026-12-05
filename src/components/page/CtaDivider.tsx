import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export type CtaProps = {
  href: string;
  label: string;
  /** A short line above the button, in the operator's voice. */
  prompt?: string;
};

/**
 * The call to action that closes a page (D26). For now the button stands
 * alone, centred under its prompt: the owner removed the red side lines and
 * then the housing frame (2026-12-06) and will rework this part later.
 */
export function CtaDivider({
  href,
  label,
  prompt,
  className,
}: CtaProps & { className?: string }) {
  return (
    <div data-cta className={cn("text-center", className)}>
      {prompt && <p className="mb-6 type-lead text-steel">{prompt}</p>}
      <ButtonLink href={href}>{label}</ButtonLink>
    </div>
  );
}
