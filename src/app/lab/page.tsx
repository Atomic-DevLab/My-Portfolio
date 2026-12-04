import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/page/PageShell";
import { ControlsSection } from "./_sections/ControlsSection";
import { ElementsSection } from "./_sections/ElementsSection";
import { FramesSection } from "./_sections/FramesSection";
import { LabelSection } from "./_sections/LabelSection";
import { MediaSection } from "./_sections/MediaSection";
import { MotionSection } from "./_sections/MotionSection";
import { ShellSection } from "./_sections/ShellSection";
import { PaletteSection } from "./_sections/PaletteSection";
import { TypeSection } from "./_sections/TypeSection";

export const metadata: Metadata = {
  title: "Lab",
  robots: { index: false, follow: false },
};

// The component lab: visible locally and on Vercel previews, a 404 in
// production. VERCEL_ENV is "production" only on the production deployment.
export default function LabPage() {
  if (process.env.VERCEL_ENV === "production") notFound();

  return (
    <PageShell
      backdrop="Lab"
      plate={{
        label: ["Lab", "Elements"],
        title: "Lab",
        number: "LAB",
        lead: "Every token and component, built and checked here before a page uses it.",
      }}
    >
      <ElementsSection />
      <PaletteSection />
      <TypeSection />
      <LabelSection />
      <FramesSection />
      <ControlsSection />
      <MediaSection />
      <ShellSection />
      <MotionSection />
    </PageShell>
  );
}
