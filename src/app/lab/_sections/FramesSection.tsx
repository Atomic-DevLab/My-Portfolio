import { Chamfer } from "@/components/frames/Chamfer";
import { Frame } from "@/components/frames/Frame";
import type { FrameShape } from "@/components/frames/geometry";
import { chamfer } from "@/components/frames/tokens";
import { Label } from "@/components/ui/Label";
import { LabSection } from "../_components/LabSection";
import { WidthSpecimens } from "../_components/WidthSpecimens";

const shapes: {
  name: string;
  use: string;
  shape: FrameShape;
  spacing: string;
}[] = [
  {
    name: "Panel",
    use: "Two small cuts. The default when a block needs a frame at all.",
    shape: { cuts: { tl: chamfer.md, br: chamfer.md } },
    spacing: "",
  },
  {
    name: "Dossier",
    use: "One deep cut and one bar, from Subject 25. A signature: once per page.",
    shape: {
      cuts: { br: chamfer.xl },
      bars: [{ edge: "top", length: 64 }],
    },
    spacing: "",
  },
  {
    name: "Title window",
    use: "A raised tab and a bottom notch, from the Subject 25 image frame. A signature: once per page.",
    shape: {
      cuts: { tl: chamfer.lg, tr: chamfer.lg, br: chamfer.lg, bl: chamfer.lg },
      notches: [
        { edge: "top", align: "center", length: 120, depth: -8 },
        { edge: "bottom", align: "center", length: 80, depth: 6 },
      ],
    },
    spacing: "mt-3",
  },
];

export function FramesSection() {
  return (
    <LabSection
      id="frames"
      title="Frames"
      phase="Phase 4.5"
      description="SVG frames measure their box and draw the exact outline. Straight lines land on whole device pixels, like CSS borders, so they stay crisp at 125% and 150% display scaling."
    >
      <div className="space-y-16">
        {shapes.map((item) => (
          <div key={item.name}>
            <h3 className="type-subheading">{item.name}</h3>
            <p className="mt-1 type-body text-steel">{item.use}</p>
            <div className="mt-6">
              <WidthSpecimens>
                <Frame
                  shape={item.shape}
                  className={`p-6 sm:p-8 ${item.spacing}`}
                >
                  <Label parts={["File MA-001", "2026"]} />
                  <p className="mt-3 max-w-prose type-body">
                    Built the identity system first: a mark, a typeface and a
                    frame language that holds from a phone screen to a stadium
                    banner.
                  </p>
                </Frame>
              </WidthSpecimens>
            </div>
          </div>
        ))}

        <div>
          <h3 className="type-subheading">Filled surface</h3>
          <p className="mt-1 type-body text-steel">
            CSS only, for filled shapes such as the primary button and the MA
            mark. Outlines are never built this way.
          </p>
          <Chamfer size="lg" fill="panel" className="mt-6 max-w-md p-6">
            <p className="type-body text-steel">
              Panel fill, cut top-left and bottom-right.
            </p>
          </Chamfer>
        </div>
      </div>
    </LabSection>
  );
}
