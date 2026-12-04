import type { ReactNode } from "react";
import { SectionBar } from "@/components/page/SectionBar";
import { Label } from "@/components/ui/Label";

type LabSectionProps = {
  id: string;
  title: string;
  phase: string;
  description: string;
  children: ReactNode;
};

/** One lab section, opened by a section bar like every page section (D26). */
export function LabSection({
  id,
  title,
  phase,
  description,
  children,
}: LabSectionProps) {
  return (
    <section aria-labelledby={`${id}-title`}>
      <SectionBar id={`${id}-title`} title={title} />
      <Label parts={["Lab", phase]} className="mt-4" />
      <p className="mt-3 max-w-prose type-body text-steel">{description}</p>
      <div className="mt-block">{children}</div>
    </section>
  );
}
