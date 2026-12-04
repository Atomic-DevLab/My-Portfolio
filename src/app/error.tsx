"use client"; // Error boundaries must be Client Components.

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";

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
    <>
      <Label parts={["Error"]} />
      <h1 className="mt-3 type-title">Something went wrong</h1>
      <p className="mt-6 max-w-prose type-body text-steel">
        This page failed to load. Trying again usually fixes it.
      </p>
      <Button variant="outline" onClick={() => retry()} className="mt-8">
        Try again
      </Button>
    </>
  );
}
