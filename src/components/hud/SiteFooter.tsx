import { Arrow } from "@/components/frames/Marks";
import { MotionToggle } from "@/components/motion/MotionToggle";
import { build, site } from "@/content/site";
import { BrandMark } from "./BrandMark";
import { LocalTime } from "./LocalTime";

/**
 * The footer (D26, D42): one quiet line. Whose site this is, where they are
 * and what time it is there, the build, and the two things to press. What
 * the pages say already is not said again. No navigation landmark: it would
 * repeat the header.
 */
export function SiteFooter() {
  return (
    <footer
      data-site-footer
      className="site-footer mt-section border-t border-line bg-void"
    >
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-x-10 gap-y-5 px-gutter py-6 type-micro text-steel">
        <p className="flex items-center gap-4">
          <BrandMark />
          <span>
            <span aria-hidden="true">(C)</span>
            <span className="sr-only">Copyright</span> {site.established}{" "}
            {site.name}
          </span>
        </p>
        <p>
          {site.role}, {site.base}{" "}
          <span className="text-bone">
            <LocalTime />
          </span>
        </p>
        <p>
          <span className="sr-only">Build </span>
          {build.version} {"//"} {build.commit}
        </p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <a
            href={site.github.href}
            className="group inline-flex min-h-6 items-center gap-2 type-control text-steel no-underline"
          >
            GitHub
            <Arrow className="h-2 w-4 -rotate-45 group-hover:text-bone motion-safe:transition-colors motion-safe:duration-(--duration-control)" />
          </a>
          <MotionToggle />
        </div>
      </div>
    </footer>
  );
}
