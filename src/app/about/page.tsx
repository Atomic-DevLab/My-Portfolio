import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <>
      <h1 className="type-title">About</h1>
      <p className="mt-6 max-w-prose type-body">
        PLACEHOLDER: operator profile arrives in Phase 5.
      </p>
    </>
  );
}
