import type { CSSProperties } from "react";
import { Diagonal } from "@/components/frames/Outline";
import { CommsLink } from "./CommsLink";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { Wordmark } from "./Wordmark";

/**
 * The top bar (D26), after the КИБЕРСИСТЕМ header: a dark plate over a red
 * base line, with a centre tab hanging 16 px lower around the navigation,
 * and the contact link on the right, mirroring the wordmark (CommsLink).
 * All CSS (src/app/hud.css), so it is drawn in the server HTML.
 *
 * It stays on screen (sticky). The page reserves its height with
 * scroll-padding (`scroll-pt-header` on <html>), so in-page links and
 * keyboard focus never land underneath it. `site-header` names it for
 * scene cuts, which keep it still above the moving page (transitions.css).
 */
export function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-30 h-plate">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-plate border-b border-accent bg-panel-raised"
      />
      <div className="relative mx-auto grid h-plate max-w-content grid-cols-[minmax(0,1fr)_auto] grid-rows-[var(--spacing-plate)] items-center gap-4 px-gutter md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <Wordmark />
        <nav
          aria-label="Main"
          data-form-part
          style={{ "--bi": 1 } as CSSProperties}
          className="header-tab hidden px-10 md:block"
        >
          <span aria-hidden="true" className="header-tab-fill" />
          <span
            aria-hidden="true"
            className="absolute right-4 bottom-0 left-4 border-b border-accent"
          />
          <Diagonal
            rising={false}
            className="header-tab-step left-0 text-accent"
          />
          <Diagonal className="header-tab-step right-0 text-accent" />
          <div className="relative flex h-plate items-center">
            <NavLinks variant="header" />
          </div>
        </nav>
        <div
          data-form-part
          style={{ "--bi": 2 } as CSSProperties}
          className="flex items-center justify-end gap-3"
        >
          <div className="hidden md:block">
            <CommsLink />
          </div>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
