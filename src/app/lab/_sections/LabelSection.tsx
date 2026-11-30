import { Label } from "@/components/ui/Label";
import { LabSection } from "../_components/LabSection";

export function LabelSection() {
  return (
    <LabSection
      id="labels"
      title="Bracket labels"
      phase="Phase 2"
      description="Metadata in bracket notation. Screen readers hear the words with a pause between them, not the brackets and slashes."
    >
      <div className="flex flex-col items-start gap-4">
        <Label parts={["Branding", "Gaming"]} />
        <Label parts={["File MA-007", "Software", "C++"]} tone="bone" />
        <Label parts={["Status", "Active"]} tone="accent" />
        <Label
          parts={[
            "A very long category label",
            "That has to wrap on a phone",
            "Without breaking",
          ]}
        />
      </div>
    </LabSection>
  );
}
