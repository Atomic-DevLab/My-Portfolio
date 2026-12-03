import { MotionToggle } from "@/components/motion/MotionToggle";
import { site } from "@/content/site";

/**
 * Name, role, the motion toggle and the year. No navigation: it would
 * repeat the header (D20). Contact channels join it in Phase 8.
 */
export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-content flex-wrap items-end justify-between gap-x-8 gap-y-4 px-gutter py-10">
        <div>
          <p className="type-control text-bone">{site.name}</p>
          <p className="mt-2 type-control text-steel">{site.role}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
          <MotionToggle />
          <p className="type-micro text-steel">© {site.established}</p>
        </div>
      </div>
    </footer>
  );
}
