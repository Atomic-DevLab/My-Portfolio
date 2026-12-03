import { ChamferSurface } from "@/components/frames/ChamferSurface";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

const initials = site.name
  .split(" ")
  .map((word) => word[0])
  .join("");

/**
 * The MA mark: initials on a small bone chamfer (D11 placeholder until the
 * owner designs the real one). The header and the intro render this same
 * component, so the intro's large mark lands on an identical twin.
 * Decorative: the name next to it, or the page heading, carries the text.
 */
export function BrandMark({
  className,
  ...rest
}: { className?: string } & Record<`data-${string}`, boolean | string>) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative isolate inline-block px-1.5 py-1 type-label font-bold text-void",
        className,
      )}
      {...rest}
    >
      <ChamferSurface size="xs" fill="bone" className="-z-10" />
      {initials}
    </span>
  );
}
