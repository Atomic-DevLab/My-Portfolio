import { CornerBrackets } from "@/components/frames/CornerBrackets";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { Tag } from "@/components/ui/Tag";
import { LabSection } from "../_components/LabSection";

export function ControlsSection() {
  return (
    <LabSection
      id="controls"
      title="Controls"
      phase="Phases 4.5 and 8"
      description="Hover brightens the border. Press Tab to see keyboard focus: small brackets lock onto the control. Pressing scales it to 0.97. Fields use the same brackets, and an invalid field gets a signal-red border and a message under it."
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
            Keyboard focus, shown permanently for review
          </p>
          <div className="relative mt-4 inline-flex min-h-11 items-center border border-bone px-6 type-control">
            <CornerBrackets size={6} offset={5} className="text-bone" />
            Focused control
          </div>
        </div>

        <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
          <TextField id="lab-field" label="Name" autoComplete="off" />
          <TextField
            id="lab-field-error"
            label="Email"
            defaultValue="ada@"
            error="Enter a full email address, like name@example.com."
            autoComplete="off"
          />
          <TextAreaField
            id="lab-field-area"
            label="Message"
            rows={3}
            className="sm:col-span-2"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <Tag>Branding</Tag>
          <Tag>C++</Tag>
          <Tag tone="accent">Featured</Tag>
          <Tag tone="accent" status>
            Available for work (demo)
          </Tag>
        </div>
      </div>
    </LabSection>
  );
}
