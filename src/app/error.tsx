"use client"; // Error boundaries must be Client Components.

import { useEffect } from "react";
import { HazardTriangle } from "@/components/frames/Marks";
import { PageShell } from "@/components/page/PageShell";
import { Panel } from "@/components/panels/Panel";
import { Button } from "@/components/ui/Button";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageShell
      backdrop="Fault"
      plate={{
        label: ["System fault", "Retry"],
        title: "Something went wrong",
        number: "500",
        lead: "This page failed to load. Trying again usually fixes it.",
      }}
    >
      <Panel
        corner="triangle"
        className="grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center"
      >
        <HazardTriangle className="w-16 text-hazard" />
        <div>
          <p aria-hidden="true" className="type-label text-hazard">
            System fault // retry
          </p>
          <Button onClick={() => retry()} className="mt-6">
            Try again
          </Button>
        </div>
      </Panel>
    </PageShell>
  );
}
