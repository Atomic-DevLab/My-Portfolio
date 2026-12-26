import { Barcode, DotMatrix } from "@/components/frames/Marks";
import { Outline } from "@/components/frames/Outline";
import { BrandMark } from "@/components/hud/BrandMark";
import { LocalTime } from "@/components/hud/LocalTime";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { bootAt as at } from "@/lib/choreography";
import { cn } from "@/lib/cn";
import { DataRows } from "./DataRows";

const SERIAL = "MA-000";

/** The cut corners of the slot that holds the mark. */
const SLOT_CUT = 12;

/**
 * The operator's identification card (the T-012 ID card): a side strip
 * with vertical text, a chamfered slot holding the MA mark, real data rows
 * (with the live local time), a dot field, a barcode and a serial. In the
 * page birth (D33) its frame draws and extrudes, its parts power on, its
 * rows fill one by one and a band sweeps down them (boot.css).
 */
export function IdCard({ className }: { className?: string }) {
  const files = String(projects.length).padStart(2, "0");

  return (
    <Outline
      as="section"
      aria-label="Operator card"
      data-boot-frame
      cuts={{ tr: 22, bl: 22 }}
      tone="steel"
      fill="panel"
      heavy="top"
      className={cn("grid grid-cols-[2rem_minmax(0,1fr)]", className)}
    >
      <div
        aria-hidden="true"
        data-boot-flick
        style={at(0)}
        className="flex items-center justify-center border-r border-line py-6"
      >
        <span className="hud-vertical type-micro whitespace-nowrap text-steel">
          {`Dossier // ${SERIAL} // ${site.established}`}
        </span>
      </div>

      <div className="p-panel">
        <div className="flex items-center gap-4 sm:gap-5">
          <div data-boot-flick style={at(1)} className="relative shrink-0">
            <Outline
              cuts={{ tl: SLOT_CUT, br: SLOT_CUT }}
              tone="steel"
              fill="void"
              className="grid size-24 place-items-center sm:size-32"
            >
              <BrandMark className="scale-200" />
            </Outline>
            <span
              aria-hidden="true"
              className="absolute -bottom-2.5 left-3 bg-bone px-1.5 py-0.5 type-micro text-void"
            >
              Operator
            </span>
          </div>
          <div
            aria-hidden="true"
            data-boot-flick
            style={at(2)}
            className="grid min-w-0 gap-3"
          >
            <p className="type-label text-steel">
              [ ID // <span className="whitespace-nowrap">{SERIAL} ]</span>
            </p>
            <DotMatrix cols={6} rows={3} gap={7} className="text-line-strong" />
            <Barcode value={site.name} height={18} className="text-bone" />
          </div>
        </div>

        <div className="relative mt-8">
          <DataRows
            bootFrom={3}
            rows={[
              ["Operator", site.name],
              ["Role", site.role],
              ["Base", site.base],
              ["Local time", <LocalTime key="time" />],
              ["Files", files],
            ]}
          />
          <span aria-hidden="true" data-boot-sweep className="boot-sweep" />
        </div>

        <p
          aria-hidden="true"
          data-boot-flick
          style={at(8)}
          className="mt-4 flex flex-wrap justify-between gap-x-4 gap-y-1 type-micro whitespace-nowrap text-steel"
        >
          <span>
            Serial :: {SERIAL}-{site.established}
          </span>
          <span data-boot-signal style={at(1)} className="text-accent-bright">
            Clearance :: guest
          </span>
        </p>
      </div>

      <span
        aria-hidden="true"
        data-boot-flick
        style={at(3)}
        className="absolute top-10 -right-[9px] h-20 w-[5px] bg-bone"
      />
      <span
        aria-hidden="true"
        data-boot-flick
        style={at(4)}
        className="absolute top-3 right-8"
      >
        <DotMatrix cols={2} rows={2} gap={4} className="text-bone" />
      </span>
    </Outline>
  );
}
