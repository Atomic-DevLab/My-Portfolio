import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <>
      <h1 className="text-3xl font-bold uppercase">About</h1>
      <p className="mt-6 max-w-prose">
        PLACEHOLDER: operator profile arrives in Phase 5.
      </p>
    </>
  );
}
