import { MobileMenuPanel } from "@/components/hud/MobileMenuPanel";
import { LabSection } from "../_components/LabSection";

export function ShellSection() {
  return (
    <LabSection
      id="shell"
      title="Mobile menu"
      phase="Phase 4.5"
      description="Below 1024 px the navigation lives in a full-screen menu, a native modal dialog opened from the Menu button. Shown here at phone size for review."
    >
      {/* Its type follows the window, so here it is told a phone's size. */}
      <div className="h-[40rem] max-w-[360px] [--text-title:1.625rem]">
        <MobileMenuPanel titleId="site-menu-preview-title" as="h3" />
      </div>
    </LabSection>
  );
}
