import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { SliceText } from "@/components/motion/SliceText";
import { PageShell } from "@/components/page/PageShell";
import { Track } from "@/components/frames/Marks";
import { ButtonLink } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { plates } from "@/content/pages";
import { site } from "@/content/site";
import { bootAt as at } from "@/lib/choreography";

/*
  Phase 10 lab harness: the home page's hero, built from the same
  components as src/app/page.tsx, with the right-hand column open. Each
  3D concept mounts there (or over the whole hero, with `full`), so it is
  judged in the real page, not on a page of its own. Local and preview
  builds only, like /lab.
*/
export function HeroLab({
  right,
  overlay,
  below,
  backdrop = "MA",
}: {
  /** The right-hand column: the concept, in place of or around the ID card. */
  right: ReactNode;
  /** Optional: a layer over the whole hero (for concepts that span it). */
  overlay?: ReactNode;
  /** Optional: notes or controls under the hero. */
  below?: ReactNode;
  backdrop?: string;
}) {
  if (process.env.VERCEL_ENV === "production") notFound();

  return (
    <PageShell backdrop={backdrop}>
      <section
        aria-labelledby="hero-title"
        className="relative grid grid-cols-1 items-center gap-block lg:grid-cols-12 lg:gap-x-12 lg:py-block"
      >
        {overlay}
        <div data-form-plane="left" className="lg:col-span-7">
          <div data-boot-flick>
            <Label parts={plates.home.label} />
          </div>
          <SliceText
            id="hero-title"
            text={site.name}
            className="mt-5 type-display"
          />
          <div
            data-boot-flick
            style={at(2)}
            className="mt-5 flex items-center gap-4"
          >
            <span
              aria-hidden="true"
              data-boot-signal
              className="h-px w-10 bg-accent"
            />
            <p className="type-heading text-steel">{site.role}</p>
          </div>
          <p data-boot-scan className="mt-8 max-w-xl type-lead text-bone">
            {site.tagline}
          </p>
          <p
            data-boot-scan
            style={at(1)}
            className="mt-4 max-w-xl type-body text-steel"
          >
            {site.intro}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <ButtonLink href="/work" index="01" data-boot-signal style={at(2)}>
              Explore my work
            </ButtonLink>
            <ButtonLink
              href="/about"
              index="02"
              variant="outline"
              data-boot-flick
              style={at(9)}
            >
              About me
            </ButtonLink>
            <span data-boot-flick style={at(10)} className="hidden xl:inline">
              <Track />
            </span>
          </div>
        </div>
        <div data-form-plane="right" className="relative lg:col-span-5">
          {right}
        </div>
      </section>
      {below}
    </PageShell>
  );
}
