"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import { Chevrons } from "@/components/frames/Marks";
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
 * with a small red square. In the menu each link is a numbered row as wide
 * as the pane, so it is easy to hit, and the square stands where the other
 * rows point on.
 */
export function NavLinks({ variant, onNavigate }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <ul
      className={cn(
        variant === "header"
          ? "flex items-center gap-9"
          : "border-b border-line-strong max-[22.4rem]:[--text-title:1.25rem]",
      )}
    >
      {site.nav.map((item, index) => {
        const isPage = pathname === item.href;
        const isSection = !isPage && pathname.startsWith(`${item.href}/`);
        const current = isPage || isSection;
        // Always in the page, shown or not: the 404 page is one static file
        // served at many addresses, so its HTML cannot know the section.
        const marker = (
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 shrink-0",
              current && "bg-accent",
              !current && variant === "menu" && "hidden",
            )}
          />
        );

        return (
          <li
            key={item.href}
            style={{ "--row": index } as CSSProperties}
            className={cn(
              variant === "menu" && "menu-row border-t border-line-strong",
            )}
          >
            <Link
              href={item.href}
              aria-current={isPage ? "page" : isSection ? "true" : undefined}
              onClick={onNavigate}
              className={cn(
                "no-underline",
                variant === "menu"
                  ? "flex items-center gap-3 py-4 text-bone min-[22.5rem]:gap-4"
                  : cn(
                      "inline-flex min-h-11 items-center gap-2 type-control motion-safe:transition-colors motion-safe:duration-(--duration-control) motion-safe:ease-out-strong",
                      current ? "text-accent-bright" : "text-steel",
                    ),
              )}
            >
              {variant === "menu" ? (
                <>
                  <span
                    aria-hidden="true"
                    className="w-10 shrink-0 bg-bone py-1 text-center type-label text-void"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block type-title">{item.label}</span>
                    <span
                      aria-hidden="true"
                      className="mt-1.5 block type-micro text-ash"
                    >
                      [ {item.world} ]
                    </span>
                  </span>
                  <span className="flex w-4 shrink-0 justify-end">
                    {marker}
                    <Chevrons
                      className={cn("h-2.5 w-4", current && "hidden")}
                    />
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
