import { LabSection } from "../_components/LabSection";
import { MotionDemo } from "../_components/MotionDemo";

export function MotionSection() {
  return (
    <LabSection
      id="motion"
      title="Motion"
      phase="Phases 6 and 7"
      description="Frames draw themselves in and one label per page decodes. Blocks below the fold rise in as you scroll to them; anything on screen at load is never hidden. Moving between pages plays a scene cut: in full the first time you reach a section, shorter after. The intro plays once per session; Replay intro shows it again. Reduce motion here, in the footer or in the operating system."
    >
      <MotionDemo />
    </LabSection>
  );
}
