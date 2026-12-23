import { ImageFrame } from "@/components/frames/ImageFrame";
import { CodeCover, CodeWindow } from "@/components/panels/CodeWindow";
import banner from "@/content/projects/talos/banner.jpg";
import { nexus } from "@/content/projects/nexus";
import { LabSection } from "../_components/LabSection";

export function MediaSection() {
  const sample = nexus.cover.kind === "code" ? nexus.cover.sample : null;

  return (
    <LabSection
      id="media"
      title="Covers"
      phase="Phases 3 and 8.5"
      description="A file's cover: artwork in a hairline image frame for design work, a code window for software (D26). In a card the code window shrinks to a decorative cover."
    >
      <div className="space-y-12">
        <ImageFrame
          image={banner}
          alt="Project Talos banner: a shattered white inverted triangle between an asset profile and a line of system text, white on black"
          sizes="(min-width: 768px) 768px, calc(100vw - 2rem)"
          caption="File MA-001 // Project Talos // banner"
          className="max-w-3xl"
        />
        {sample && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <CodeWindow sample={sample} />
            <CodeCover sample={sample} className="aspect-[16/10]" />
          </div>
        )}
      </div>
    </LabSection>
  );
}
