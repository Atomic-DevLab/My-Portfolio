import type { ReactNode } from "react";
import { Arrow, DotMatrix } from "@/components/frames/Marks";
import { MotionToggle } from "@/components/motion/MotionToggle";
import { projects } from "@/content/projects";
import { build, site } from "@/content/site";
import { BrandMark } from "./BrandMark";
import { LocalTime } from "./LocalTime";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="contents">
      <dt className="text-steel">{label}</dt>
      <dd className="text-bone">{children}</dd>
    </div>
  );
}

/** Label and value, each in a column of its own. On a narrow screen the two
 *  lists stand under each other, so their columns are the same. */
const rows =
  "grid grid-cols-[7.25rem_minmax(0,1fr)] content-start gap-x-4 gap-y-2 type-micro lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-x-6 lg:border-l lg:border-line lg:pt-1 lg:pl-10";

/**
 * The footer (D26), after the T-012 sheet footer: a bone tag, columns of
 * small real data (who, where, the local time, the build), the motion
 * toggle and the mark. No navigation landmark: it would repeat the header.
 */
export function SiteFooter() {
  return (
    <footer
      data-site-footer
      className="site-footer mt-section border-t border-line-strong bg-void"
    >
      <div className="mx-auto grid max-w-content grid-cols-1 gap-x-10 gap-y-8 px-gutter py-8 sm:grid-cols-2 lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto]">
        <div className="flex flex-col justify-between gap-4">
          <p className="flex items-center gap-3 self-start bg-bone py-2 pr-6 pl-3 type-control text-void [clip-path:polygon(0_0,calc(100%-12px)_0,100%_12px,100%_100%,0_100%)]">
            Dossier // {site.shortName}
            <DotMatrix cols={2} rows={2} gap={4} className="text-void" />
          </p>
          <p className="type-micro text-steel">
            <span aria-hidden="true">(C)</span>
            <span className="sr-only">Copyright</span> {site.established}{" "}
            {site.name}
          </p>
        </div>

        <dl className={rows}>
          <Row label="Operator">{site.name}</Row>
          <Row label="Role">{site.role}</Row>
          <Row label="Base">{site.base}</Row>
        </dl>

        <dl className={rows}>
          <Row label="Local time">
            <LocalTime />
          </Row>
          <Row label="Files">{String(projects.length).padStart(2, "0")}</Row>
          <Row label="Build">
            {build.version} {"//"} {build.commit}
          </Row>
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 sm:col-span-2 lg:col-span-1 lg:flex-col lg:items-end lg:border-l lg:border-line lg:pl-10">
          <a
            href={site.github.href}
            className="group inline-flex items-center gap-2 type-control text-steel no-underline"
          >
            GitHub
            <Arrow className="h-2 w-4 -rotate-45 group-hover:text-bone motion-safe:transition-colors motion-safe:duration-(--duration-control)" />
          </a>
          <MotionToggle />
          <BrandMark className="hidden lg:inline-block" />
        </div>
      </div>
    </footer>
  );
}
