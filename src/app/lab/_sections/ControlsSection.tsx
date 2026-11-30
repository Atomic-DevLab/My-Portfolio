import { CornerBrackets } from "@/components/frames/CornerBrackets";
import { Button, ButtonLink } from "@/components/ui/Button";
import { StatBar } from "@/components/ui/StatBar";
import { Tag } from "@/components/ui/Tag";
import { LabSection } from "../_components/LabSection";

export function ControlsSection() {
  return (
    <LabSection
      id="controls"
      title="Controls"
      phase="Phase 3"
      description="Press Tab to move through the buttons: target-lock brackets mark keyboard focus and hover. Pressing scales the button to 0.97."
    >
      <div className="space-y-12">
        <div className="flex flex-wrap items-center gap-6">
          <Button>Open file</Button>
          <Button variant="outline">View archive</Button>
          <ButtonLink href="/work" variant="outline">
            Archive link
          </ButtonLink>
          <Button disabled>Disabled</Button>
        </div>

        <div>
          <p className="type-micro text-steel">
            Target lock, shown permanently for review
          </p>
          <div className="relative mt-4 inline-flex min-h-11 items-center px-6 type-control">
            <CornerBrackets size={8} offset={6} className="text-bone" />
            Locked target
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Tag>Pending</Tag>
          <Tag tone="accent" status>
            Active
          </Tag>
          <Tag tone="hazard" status>
            Override denied
          </Tag>
          <Tag>File MA-007</Tag>
        </div>

        <div className="grid max-w-xl gap-6">
          <StatBar
            label="Files accessed (demo)"
            value={3}
            max={7}
            valueText="3 of 7 files"
          />
          <StatBar
            label="Case studies written (demo)"
            value={1}
            max={7}
            valueText="1 of 7"
            tone="accent"
          />
        </div>
      </div>
    </LabSection>
  );
}
