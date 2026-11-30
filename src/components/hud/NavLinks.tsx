"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

type NavLinksProps = {
  variant: "header" | "menu" | "footer";
  /** Called when a link is chosen, e.g. to close the pause menu. */
  onNavigate?: () => void;
};

const fade =
  "motion-safe:transition-colors motion-safe:duration-(--duration-control) motion-safe:ease-out-strong";

/**
 * The site navigation, in three layouts. It marks where the visitor is:
 * aria-current="page" on the exact page, and "true" inside a section (a
 * project file is inside Work). Screen readers announce both; sighted
 * visitors see a signal-red status light.
 */
export function NavLinks({ variant, onNavigate }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <ul
      className={cn(
        variant === "header" && "flex items-center gap-8",
        variant === "menu" && "space-y-7",
        variant === "footer" && "flex flex-wrap gap-x-6",
      )}
    >
      {site.nav.map((item) => {
        const isPage = pathname === item.href;
        const isSection = !isPage && pathname.startsWith(`${item.href}/`);
        const current = isPage || isSection;
        const light = (
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 shrink-0",
              current ? "bg-accent" : "bg-transparent",
            )}
          />
        );

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isPage ? "page" : isSection ? "true" : undefined}
              onClick={onNavigate}
              className={cn(
                "no-underline",
                variant === "menu"
                  ? "block text-bone"
                  : cn(
                      "inline-flex min-h-11 items-center gap-2 type-control",
                      current ? "text-bone" : "text-steel hover:text-bone",
                      fade,
                    ),
              )}
            >
              {variant === "menu" ? (
                <>
                  <span className="block type-title">{item.label}</span>
                  <span
                    aria-hidden="true"
                    className="mt-2 flex items-center gap-2 type-micro text-steel"
                  >
                    {current && light}[ {item.world} ]
                    {current && " // You are here"}
                  </span>
                </>
              ) : (
                <>
                  {variant === "header" && light}
                  {item.label}
                </>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
