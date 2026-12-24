import type { Metadata } from "next";
import { Intro } from "@/components/hud/Intro";
import { EdgeHud } from "@/components/hud/EdgeHud";
import { GridBackdrop } from "@/components/hud/GridBackdrop";
import { SiteFooter } from "@/components/hud/SiteFooter";
import { SiteHeader } from "@/components/hud/SiteHeader";
import { TargetLock } from "@/components/hud/TargetLock";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { SceneDirector } from "@/components/motion/SceneDirector";
import { SceneConsole } from "@/components/motion/SceneConsole";
import { SceneHud } from "@/components/motion/SceneHud";
import { Tilt } from "@/components/motion/Tilt";
import { SpaceStage } from "@/components/space/SpaceStage";
import { categories, projects } from "@/content/projects";
import { site } from "@/content/site";
import { spaceContent } from "@/content/space";
import { choreographyCss } from "@/lib/choreography";
import { buildCutTargets } from "@/lib/cut-targets";
import { martianMono, orbitron, orbitronCut, titleFace } from "@/lib/fonts";
import { introScript } from "@/lib/intro-script";
import "./globals.css";
import { defaultTitle } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";

// Every route must be fully static (CLAUDE.md: every page is statically
// generated). The build fails if anything would render per request. It also
// means an unknown /work/[slug] is rendered before the response starts, so
// notFound() can still send a real 404 status instead of a streamed 200.
export const ensureStatic = "navigation";

// The base for every absolute address in the metadata (share images,
// canonical links), and the defaults a page without its own share tags
// keeps (the 404 page). Pages set theirs with pageMetadata.
export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: {
    default: defaultTitle,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.github.href }],
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_US",
    title: defaultTitle,
    description: site.description,
  },
  twitter: { card: "summary_large_image" },
};

/*
  The shell: skip link, sticky header, main, footer, then the decorative
  layers last in the DOM so they never sit in the reading or tab order: the
  fixed crosshair grid (D26), the scene cut's overlay and the intro (D29). <main> is the positioning box
  for each page's backdrop (PageShell), and `isolate` keeps that backdrop
  above the grid and below the page.
  `scroll-pt-header` keeps in-page links and focused elements out from
  under the sticky header. <main> takes focus from the skip link
  (tabIndex -1); it is a container, so it shows no focus ring.

  Two inline scripts run before the first paint. The first restores the
  visitor's "Reduce motion" choice, so a reload never flashes full motion.
  The second starts the intro on a session's first page (Intro.tsx), or
  the page boot when the intro does not play. Both
  change attributes on <html> before React hydrates, hence
  suppressHydrationWarning (which covers that one element only). The
  <noscript> style keeps every revealed block visible if JavaScript never
  runs; the intro needs no such rule, because only its script shows it.
  The <style> holds the cinematic timings (src/lib/choreography.ts) as
  CSS custom properties.
*/
// What the scene cut's screen says about each page (D29), from content.
const cutTargets = buildCutTargets({
  name: site.name,
  role: site.role,
  base: site.base,
  zone: site.timeZoneLabel,
  nav: site.nav,
  projects,
  categories,
});

const restoreMotionSetting = `try{if(localStorage.getItem("motion")==="reduced")document.documentElement.dataset.motion="reduced"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${orbitron.variable} ${orbitronCut.variable} ${titleFace.variable} ${martianMono.variable} scroll-pt-header`}
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: choreographyCss }} />
        <script dangerouslySetInnerHTML={{ __html: restoreMotionSetting }} />
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only type-control focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-bone focus:px-4 focus:py-3 focus:text-void"
        >
          Skip to content
        </a>
        <MotionProvider>
          <SiteHeader />
          <main
            id="main"
            tabIndex={-1}
            className="relative isolate mx-auto w-full max-w-content flex-1 px-gutter pt-stack focus-visible:outline-none"
          >
            {children}
          </main>
          <SiteFooter />
          <SceneDirector />
        </MotionProvider>
        <GridBackdrop />
        <SpaceStage content={spaceContent} />
        <EdgeHud />
        <SceneHud targets={cutTargets} />
        <TargetLock />
        <Tilt />
        <Intro />
        {/* The review tool for scenes (D30): previews and local builds only. */}
        {process.env.VERCEL_ENV !== "production" && <SceneConsole />}
      </body>
    </html>
  );
}
