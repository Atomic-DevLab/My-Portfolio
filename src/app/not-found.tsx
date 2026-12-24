import { PageShell } from "@/components/page/PageShell";
import { ButtonLink } from "@/components/ui/Button";
import { bootAt } from "@/lib/choreography";

/** Nothing is in the ring: there is no such file. */
export default function NotFound() {
  return (
    <PageShell
      path="/404"
      plate={{
        label: ["Error", "404"],
        title: "Page not found",
        lead: "This file is not in the archive. It may have moved, or the link may be mistyped.",
      }}
      inside={<span className="stage-number">404</span>}
      opening={
        <div data-boot-flick style={bootAt(4)} className="flex flex-wrap gap-3">
          <ButtonLink href="/work">Back to the archive</ButtonLink>
          <ButtonLink href="/" variant="outline">
            Home
          </ButtonLink>
        </div>
      }
    />
  );
}
