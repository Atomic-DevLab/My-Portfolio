import {
  Barcode,
  Chevrons,
  CornerPiece,
  Cross,
  DotMatrix,
  HazardTriangle,
} from "@/components/frames/Marks";
import { Outline } from "@/components/frames/Outline";
import { CtaDivider } from "@/components/page/CtaDivider";
import { IndexRow } from "@/components/page/IndexRow";
import { SectionBar } from "@/components/page/SectionBar";
import { DataRows } from "@/components/panels/DataRows";
import { IdCard } from "@/components/panels/IdCard";
import { Icon, type IconName } from "@/components/panels/icons";
import { Panel } from "@/components/panels/Panel";
import { FileSheet } from "@/components/project/FileSheet";
import { capabilities } from "@/content/capabilities";
import { featured } from "@/content/projects";
import { LabSection } from "../_components/LabSection";
import { WidthSpecimens } from "../_components/WidthSpecimens";

const icons: IconName[] = [
  "brand",
  "interface",
  "systems",
  "motion",
  "code",
  "network",
];

/** Every piece of the HUD library (D26, D38), as the pages use them. */
export function ElementsSection() {
  return (
    <LabSection
      id="elements"
      title="HUD elements"
      phase="Phase 8.5"
      description="The library every page is built from, drawn from the T-012 sheets and the owner's posters. Outlines are CSS borders plus one-device-pixel diagonals, so check them at 125%."
    >
      <div className="space-y-16">
        <div>
          <p className="type-micro text-steel">Outlines and text boxes</p>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <Outline cuts={{ tl: 16, br: 16 }} className="p-panel type-body">
              Outline, cut top-left and bottom-right
            </Outline>
            <Panel corner="triangle" tick="right">
              <p className="type-body">
                Panel with a corner triangle and a side tick
              </p>
            </Panel>
            <Panel corner="dots" tab="■ MA-007 ■ 03 sections" cuts={{ tr: 14 }}>
              <p className="type-body">Panel with dots and a data tab</p>
            </Panel>
          </div>
        </div>

        {/* These answer to the window, not to a box: resize it to see
            them on a phone. */}
        <SectionBar index="01" title="Section bar" tag="03//FILES" as="h3" />
        <SectionBar index="02" title="A narrow column's bar" as="h3" compact />
        <div className="index-list">
          <IndexRow
            href={`/work/${capabilities[0].file}`}
            number={capabilities[0].id}
            title={capabilities[0].title}
            as="h3"
            more="See the file"
          >
            {capabilities[0].body}
          </IndexRow>
        </div>
        <FileSheet project={featured[0]} as="h3" />

        {/* This one fits its box. */}
        <WidthSpecimens>
          <CtaDivider href="/contact" label="Start a conversation" />
        </WidthSpecimens>

        <div className="max-w-xl">
          <IdCard />
        </div>

        <div>
          <p className="type-micro text-steel">Data rows</p>
          <DataRows
            className="mt-4 max-w-xl"
            rows={[
              ["File", "MA-008"],
              ["Type", "Software"],
              ["Year", "2026"],
            ]}
          />
        </div>

        <div>
          <p className="type-micro text-steel">Marks</p>
          <div className="mt-6 flex flex-wrap items-center gap-10 text-bone">
            <Barcode value="MA-007" height={18} />
            <DotMatrix cols={6} rows={4} gap={8} />
            <Cross />
            <Chevrons className="text-accent" />
            <HazardTriangle className="w-12 text-hazard" />
            <CornerPiece className="w-16 text-accent" />
            {icons.map((name) => (
              <Icon key={name} name={name} className="size-8" />
            ))}
          </div>
        </div>
      </div>
    </LabSection>
  );
}
