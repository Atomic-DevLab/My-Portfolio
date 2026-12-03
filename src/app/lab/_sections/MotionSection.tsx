import { LabSection } from "../_components/LabSection";
import { MotionDemo } from "../_components/MotionDemo";

export function MotionSection() {
  return (
    <LabSection
      id="motion"
      title="Motion"
      phase="Phase 6"
      description="Frames draw themselves in and one label per page decodes. Blocks below the fold rise in as you scroll to them; anything on screen at load is never hidden. Reduce motion here, in the footer or in the operating system."
    >
      <MotionDemo />
    </LabSection>
  );
}
