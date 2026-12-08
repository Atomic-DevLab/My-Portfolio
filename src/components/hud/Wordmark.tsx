import Link from "next/link";
import { site } from "@/content/site";
import { BrandMark } from "./BrandMark";

/**
 * The home link: the MA mark and the full name stacked on two lines, like
 * an ID plate. The visible name is part of the link's accessible name, so
 * voice control ("click Muhammad Abdullah") works. The intro flies its
 * large mark onto this one (`data-brand-mark`).
 */
export function Wordmark() {
  const words = site.name.split(" ");

  return (
    <Link
      href="/"
      data-brand
      className="flex shrink-0 items-center gap-3 no-underline"
    >
      <BrandMark data-brand-mark />
      <span data-form-part className="type-label leading-tight text-bone">
        <span className="block">{words[0]}</span>
        <span className="block">{words.slice(1).join(" ")}</span>
        <span className="sr-only">, home</span>
      </span>
    </Link>
  );
}
