import { site } from "@/content/site";
import { NavLinks } from "./NavLinks";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-content flex-col gap-8 px-gutter pt-10 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="type-label text-bone">{site.name}</p>
          <p className="mt-1 type-micro text-steel">{site.role}</p>
          <p className="mt-6 type-micro text-steel">
            © {site.established} {site.name}
          </p>
        </div>
        <nav aria-label="Footer">
          <NavLinks variant="footer" />
        </nav>
      </div>
      <div
        aria-hidden="true"
        className="mx-auto flex max-w-content items-center gap-4 px-gutter pb-10"
      >
        <p className="type-micro text-ghost">
          &gt; Status: deployment confirmed {"//"} uplink stable
        </p>
        <span className="h-px min-w-8 flex-1 bg-line" />
      </div>
    </footer>
  );
}
