import type { Metadata } from "next";
import { SiteFooter } from "@/components/hud/SiteFooter";
import { SiteHeader } from "@/components/hud/SiteHeader";
import { ViewportMarks } from "@/components/hud/ViewportMarks";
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

/*
  The shell: skip link, sticky header, main, footer, then the decorative HUD
  layer last in the DOM so it never sits in the reading or tab order.
  `scroll-pt-header` keeps in-page links and focused elements out from
  under the sticky header. <main> takes focus from the skip link
  (tabIndex -1); it is a container, so it shows no focus ring.
*/
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${martianMono.variable} scroll-pt-header`}
    >
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only type-control focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-bone focus:px-4 focus:py-3 focus:text-void"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-content flex-1 px-gutter py-12 focus-visible:outline-none"
        >
          {children}
        </main>
        <SiteFooter />
        <ViewportMarks />
      </body>
    </html>
  );
}
