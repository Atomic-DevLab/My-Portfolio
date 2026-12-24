"use client"; // Error boundaries must be Client Components.

import { useEffect } from "react";
import { PageShell } from "@/components/page/PageShell";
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
      path="/error"
      plate={{
        label: ["System fault", "Retry"],
        title: "Something went wrong",
        lead: "This page failed to load. Trying again usually fixes it.",
      }}
      inside={<span className="stage-number">500</span>}
      opening={<Button onClick={() => retry()}>Try again</Button>}
    />
  );
}
