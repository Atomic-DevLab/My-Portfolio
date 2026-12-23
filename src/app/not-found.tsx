import { HazardTriangle } from "@/components/frames/Marks";
import { PageShell } from "@/components/page/PageShell";
import { Panel } from "@/components/panels/Panel";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <PageShell
      path="/404"
      plate={{
        label: ["Error", "404"],
        title: "Page not found",
        number: "404",
        lead: "This file is not in the archive. It may have moved, or the link may be mistyped.",
      }}
    >
      <Panel
        tone="line-strong"
        corner="triangle"
        className="grid grid-cols-1 gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center"
      >
        {/* A real warning, so hazard yellow is right here (D2). */}
        <HazardTriangle className="w-16 text-hazard" />
        <div>
          <p aria-hidden="true" className="type-label text-hazard">
            File not found // access path invalid
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <ButtonLink href="/work">Back to the archive</ButtonLink>
            <ButtonLink href="/" variant="outline">
              Home
            </ButtonLink>
          </div>
        </div>
      </Panel>
    </PageShell>
  );
}
