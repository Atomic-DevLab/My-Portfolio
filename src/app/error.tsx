"use client"; // Error boundaries must be Client Components.

import { useEffect } from "react";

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
      <p aria-hidden="true" className="font-mono text-sm text-steel">
        SYSTEM FAULT {"//"} RETRY
      </p>
      <h1 className="mt-2 text-3xl font-bold uppercase">
        Something went wrong
      </h1>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 border border-bone px-4 py-2 uppercase"
      >
        Try again
      </button>
    </>
  );
}
