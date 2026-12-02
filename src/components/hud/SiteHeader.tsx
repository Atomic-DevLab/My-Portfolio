import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { Wordmark } from "./Wordmark";

/**
 * The top bar. It stays on screen (sticky). The page reserves its height
 * with scroll-padding (`scroll-pt-header` on <html>), so in-page links and
 * keyboard focus never land underneath it.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-void">
      <div className="mx-auto flex h-header max-w-content items-center justify-between gap-6 px-gutter">
        <Wordmark />
        <nav aria-label="Main" className="hidden md:block">
          <NavLinks variant="header" />
        </nav>
        <MobileMenu />
      </div>
    </header>
  );
}
