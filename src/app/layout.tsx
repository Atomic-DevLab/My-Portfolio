import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import { archivo, martianMono } from "@/lib/fonts";
import "./globals.css";

// Every route must be fully static (CLAUDE.md: every page is statically
// generated). The build fails if anything would render per request. It also
// means an unknown /work/[slug] is rendered before the response starts, so
// notFound() can still send a real 404 status instead of a streamed 200.
export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: {
    default: `${site.name} | ${site.role}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
};

// Phase 2 shell: just enough structure to move between routes.
// Phase 4 replaces the header with the HUD chrome and pause menu.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${martianMono.variable}`}>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only type-control focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-bone focus:px-4 focus:py-3 focus:text-void"
        >
          Skip to content
        </a>
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-gutter py-4">
          <Link href="/" className="type-label text-bone no-underline">
            {site.shortName}
          </Link>
          <nav aria-label="Main">
            <ul className="flex gap-6">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="type-control text-steel no-underline hover:text-bone"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        <main id="main" className="px-gutter py-12">
          {children}
        </main>
      </body>
    </html>
  );
}
