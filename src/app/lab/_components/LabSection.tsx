import type { ReactNode } from "react";
import { Label } from "@/components/ui/Label";

type LabSectionProps = {
  id: string;
  title: string;
  phase: string;
  description: string;
  children: ReactNode;
};

export function LabSection({
  id,
  title,
  phase,
  description,
  children,
}: LabSectionProps) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="border-t border-line pt-10"
    >
      <Label parts={["Lab", phase]} />
      <h2 id={`${id}-title`} className="mt-3 type-heading">
        {title}
      </h2>
      <p className="mt-3 max-w-prose type-body text-steel">{description}</p>
      <div className="mt-8">{children}</div>
    </section>
  );
}
