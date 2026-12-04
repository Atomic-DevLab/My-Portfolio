"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

type NavLinksProps = {
  variant: "header" | "menu";
  /** Called when a link is chosen, e.g. to close the mobile menu. */
  onNavigate?: () => void;
};

/**
 * The site navigation, in two layouts. It marks where the visitor is:
 * aria-current="page" on the exact page and "true" inside a section (a
 * project file is inside Work). Screen readers announce both; sighted
 * visitors see the link in signal red (D26, as on the КИБЕРСИСТЕМ site)
 * with a small red square.
 */
export function NavLinks({ variant, onNavigate }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <ul
      className={cn(
        variant === "header" ? "flex items-center gap-9" : "space-y-7",
      )}
    >
      {site.nav.map((item) => {
        const isPage = pathname === item.href;
        const isSection = !isPage && pathname.startsWith(`${item.href}/`);
        const current = isPage || isSection;
        const marker = (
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
                      "inline-flex min-h-11 items-center gap-2 type-control motion-safe:transition-colors motion-safe:duration-(--duration-control) motion-safe:ease-out-strong",
                      current
                        ? "text-accent-bright"
                        : "text-steel hover:text-bone",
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
                    {current && marker}[ {item.world} ]
                  </span>
                </>
              ) : (
                <>
                  {marker}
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
