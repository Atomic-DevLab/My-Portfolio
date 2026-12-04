import { ImageFrame } from "@/components/frames/ImageFrame";
import { TitleBar } from "@/components/frames/TitleBar";
import nexusScreenshot from "@/content/projects/nexus/rest-demo.png";
import { LabSection } from "../_components/LabSection";
import { WidthSpecimens } from "../_components/WidthSpecimens";

export function MediaSection() {
  return (
    <LabSection
      id="media"
      title="Title bar and image frame"
      phase="Phase 3"
      description="The slanted title bar from Subject 25 and Project Talos, and a chamfered image frame with corner dots."
    >
      <div className="space-y-12">
        <WidthSpecimens>
          <div className="space-y-6">
            <TitleBar as="h3">Subject 25</TitleBar>
            <TitleBar as="h3">
              A much longer title that has to wrap on a phone
            </TitleBar>
          </div>
        </WidthSpecimens>
        <ImageFrame
          image={nexusScreenshot}
          alt="The Nexus REST demo: a Notes Board web page that adds, lists and deletes notes through the server's JSON API"
          sizes="(min-width: 768px) 768px, calc(100vw - 2rem)"
          caption="File MA-007 // Nexus // REST demo"
          className="max-w-3xl"
        />
      </div>
    </LabSection>
  );
}
