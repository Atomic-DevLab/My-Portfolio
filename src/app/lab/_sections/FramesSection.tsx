import { Chamfer } from "@/components/frames/Chamfer";
import { Frame } from "@/components/frames/Frame";
import type { FrameShape } from "@/components/frames/geometry";
import { Label } from "@/components/ui/Label";
import { LabSection } from "../_components/LabSection";
import { WidthSpecimens } from "../_components/WidthSpecimens";

const shapes: {
  name: string;
  reference: string;
  shape: FrameShape;
  tone: "line-strong" | "bone";
  strokeWidth: 1 | 2;
  fill: "none" | "panel";
  spacing: string;
}[] = [
  {
    name: "Panel",
    reference: "Two cut corners. The default container.",
    shape: { cuts: { tl: 14, br: 14 } },
    tone: "line-strong",
    strokeWidth: 1,
    fill: "panel",
    spacing: "",
  },
  {
    name: "Dossier log",
    reference: "Subject 25 log panel: one deep cut, bars along two edges.",
    shape: {
      cuts: { br: 40 },
      bars: [
        { edge: "top", length: 72 },
        { edge: "left", offset: 24, length: 56 },
      ],
    },
    tone: "bone",
    strokeWidth: 2,
    fill: "none",
    spacing: "",
  },
  {
    name: "Title window",
    reference:
      "Subject 25 image frame: a raised tab on top, a notch in the bottom.",
    shape: {
      cuts: { tl: 24, tr: 24, br: 24, bl: 24 },
      notches: [
        { edge: "top", align: "center", length: 140, depth: -10 },
        { edge: "bottom", align: "center", length: 96, depth: 8 },
      ],
    },
    tone: "bone",
    strokeWidth: 1,
    fill: "none",
    spacing: "mt-3",
  },
  {
    name: "Side notch",
    reference: "One cut corner and a notch on the right edge.",
    shape: {
      cuts: { tr: 14 },
      notches: [{ edge: "right", offset: 24, length: 40, depth: 6 }],
    },
    tone: "line-strong",
    strokeWidth: 1,
    fill: "none",
    spacing: "",
  },
];

export function FramesSection() {
  return (
    <LabSection
      id="frames"
      title="Frames"
      phase="Phase 3"
      description="Tier 2 frames measure their box and draw the exact outline in SVG: cuts, notches, tabs and bars. They appear just after the page loads. Tier 1 surfaces below need no JavaScript."
    >
      <div className="space-y-16">
        {shapes.map((item) => (
          <div key={item.name}>
            <h3 className="type-subheading">{item.name}</h3>
            <p className="mt-1 type-body text-steel">{item.reference}</p>
            <div className="mt-6">
              <WidthSpecimens>
                <Frame
                  shape={item.shape}
                  tone={item.tone}
                  strokeWidth={item.strokeWidth}
                  fill={item.fill}
                  className={`p-6 sm:p-8 ${item.spacing}`}
                >
                  <Label parts={["Intel", "20/03/2047"]} />
                  <p className="mt-3 max-w-prose type-body">
                    We are observing a terrifying evolution. The power graph is
                    no longer a linear progression; it is a vertical line.
                  </p>
                </Frame>
              </WidthSpecimens>
            </div>
          </div>
        ))}

        <div>
          <h3 className="type-subheading">Tier 1 surfaces</h3>
          <p className="mt-1 type-body text-steel">
            CSS only. A filled surface, and an outline whose 45-degree edges
            match the straight ones.
          </p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <Chamfer size="lg" fill="panel" className="p-6">
              <p className="type-label text-bone">Filled</p>
              <p className="mt-2 type-body text-steel">
                Panel fill, cut top-left and bottom-right.
              </p>
            </Chamfer>
            <Chamfer
              size="lg"
              fill="void"
              line="line-strong"
              corners={["tl", "tr", "br", "bl"]}
              className="p-6"
            >
              <p className="type-label text-bone">Outline</p>
              <p className="mt-2 type-body text-steel">
                All four corners, 1px line.
              </p>
            </Chamfer>
          </div>
        </div>
      </div>
    </LabSection>
  );
}
