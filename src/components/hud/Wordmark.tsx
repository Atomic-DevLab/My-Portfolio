import Link from "next/link";
import { ChamferSurface } from "@/components/frames/ChamferSurface";
import { site } from "@/content/site";

/**
 * The home link: a typographic MA mark (D11 placeholder until the owner
 * designs the real one) and the full name stacked on two lines, like an ID
 * plate. The visible name is part of the link's accessible name, so voice
 * control ("click Muhammad Abdullah") works.
 */
export function Wordmark() {
  const words = site.name.split(" ");
  const initials = words.map((word) => word[0]).join("");

  return (
    <Link
      href="/"
      data-brand
      className="flex shrink-0 items-center gap-3 no-underline"
    >
      <span
        aria-hidden="true"
        className="relative isolate px-1.5 py-1 type-label font-bold text-void"
      >
        <ChamferSurface size="xs" fill="bone" className="-z-10" />
        {initials}
      </span>
      <span className="type-label leading-tight text-bone">
        <span className="block">{words[0]}</span>
        <span className="block">{words.slice(1).join(" ")}</span>
        <span className="sr-only">, home</span>
      </span>
    </Link>
  );
}
