import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/page/PageShell";
import { concepts } from "./concepts";

export const metadata: Metadata = {
  title: "3D lab",
  robots: { index: false, follow: false },
};

/** Phase 10: every 3D concept, each shown inside the real home hero. */
export default function ThreeLabPage() {
  if (process.env.VERCEL_ENV === "production") notFound();

  return (
    <PageShell
      backdrop="3D"
      plate={{
        label: ["Lab", "Phase 10"],
        title: "3D concepts",
        number: "LAB",
        lead: "Each concept runs inside the real home hero, so it is judged in the page it is for.",
      }}
    >
      <ul className="grid grid-cols-1 gap-4">
        {concepts.map((concept) => (
          <li key={concept.slug}>
            <Link
              href={`/lab/3d/${concept.slug}`}
              className="grid gap-1 border border-line p-panel hover:border-line-strong focus-visible:border-bone"
            >
              <span className="type-heading text-bone">{concept.title}</span>
              <span className="type-body text-steel">{concept.pitch}</span>
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
