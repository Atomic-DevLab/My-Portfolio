import Image from "next/image";
import { chamferClipPath, insetChamfer } from "@/components/frames/geometry";
import { Barcode, DotMatrix } from "@/components/frames/Marks";
import { Outline } from "@/components/frames/Outline";
import { LocalTime } from "@/components/hud/LocalTime";
import { portrait } from "@/content/operator";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { bootAt as at } from "@/lib/choreography";
import { cn } from "@/lib/cn";
import { preview } from "@/lib/image-preview";
import { DataRows } from "./DataRows";

const SERIAL = "MA-000";

/** The portrait slot's cut corners, and the photo's gap inside its frame. */
const PORTRAIT_CUT = 12;
const PORTRAIT_GAP = 3;
const portraitClip = chamferClipPath({
  tl: `${insetChamfer(PORTRAIT_CUT, PORTRAIT_GAP)}px`,
  br: `${insetChamfer(PORTRAIT_CUT, PORTRAIT_GAP)}px`,
});

/**
 * The operator's identification card (the T-012 ID card): a side strip
 * with vertical text, a chamfered portrait slot holding the operator's
 * portrait (src/content/operator), real data rows (with the live local
 * time), a dot field, a barcode and a serial. `focal` marks it as the
 * first screen's card: its portrait loads early. In the page birth (D33)
 * its frame draws and extrudes, its parts power on, its rows fill one by
 * one and a band sweeps down them (boot.css).
 */
export function IdCard({
  focal = false,
  className,
}: {
  focal?: boolean;
  className?: string;
}) {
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
              cuts={{ tl: PORTRAIT_CUT, br: PORTRAIT_CUT }}
              tone="steel"
              fill="void"
              className="size-24 sm:size-32"
            >
              <Image
                src={portrait.image}
                alt={portrait.alt}
                sizes="128px"
                placeholder={preview(portrait.image)}
                preload={focal}
                className="absolute object-cover"
                style={{
                  inset: PORTRAIT_GAP,
                  width: `calc(100% - ${PORTRAIT_GAP * 2}px)`,
                  height: `calc(100% - ${PORTRAIT_GAP * 2}px)`,
                  clipPath: portraitClip,
                }}
              />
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
