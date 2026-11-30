import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Lab",
  robots: { index: false, follow: false },
};

// The component lab: visible locally and on Vercel previews, a 404 in
// production. VERCEL_ENV is "production" only on the production deployment.
export default function LabPage() {
  if (process.env.VERCEL_ENV === "production") notFound();

  return (
    <>
      <h1 className="text-3xl font-bold uppercase">Lab</h1>
      <p className="mt-6 max-w-prose">
        Tokens, type and frame components appear here from Phase 2.
      </p>
    </>
  );
}
