import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export type CtaProps = {
  href: string;
  label: string;
  /** A short line above the divider, in the operator's voice. */
  prompt?: string;
};

/**
 * The call to action that closes a page (D26), after the КИБЕРСИСТЕМ
 * divider: red lines fading in from both sides, small red nodes, and the
 * red button between them.
 */
export function CtaDivider({
  href,
  label,
  prompt,
  className,
}: CtaProps & { className?: string }) {
  return (
    <div className={cn("text-center", className)}>
      {prompt && <p className="mb-6 type-lead text-steel">{prompt}</p>}
      <div className="flex items-center gap-3 sm:gap-4">
        <span
          aria-hidden="true"
          className="hud-fade-left h-0 flex-1 border-t border-accent"
        />
        <span
          aria-hidden="true"
          className="hidden size-1.5 shrink-0 bg-accent sm:block"
        />
        <ButtonLink href={href}>{label}</ButtonLink>
        <span
          aria-hidden="true"
          className="hidden size-1.5 shrink-0 bg-accent sm:block"
        />
        <span
          aria-hidden="true"
          className="hud-fade-right h-0 flex-1 border-t border-accent"
        />
      </div>
    </div>
  );
}
