import { PauseMenuPanel } from "@/components/hud/PauseMenuPanel";
import { LabSection } from "../_components/LabSection";

export function ShellSection() {
  return (
    <LabSection
      id="shell"
      title="Pause menu"
      phase="Phase 4"
      description="Below 768 px the navigation lives in a full-screen pause menu, a native modal dialog opened from the Menu button. Shown here at phone size for review."
    >
      <div className="h-[40rem] max-w-[360px]">
        <PauseMenuPanel titleId="pause-menu-preview-title" as="h3" />
      </div>
    </LabSection>
  );
}
