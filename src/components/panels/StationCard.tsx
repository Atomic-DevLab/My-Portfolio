import { DotMatrix } from "@/components/frames/Marks";
import { Outline } from "@/components/frames/Outline";
import { LocalTime } from "@/components/hud/LocalTime";
import { DataRows } from "@/components/panels/DataRows";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { StationPoster } from "@/components/three/station-point/StationPoster";
import { StationViewport } from "@/components/three/station-point/StationViewport";
import { bootAt as at } from "@/lib/choreography";

const SERIAL = "MA-000";

/**
 * The home page's operator card with the Station Point (D35): the ID
 * card's frame, side strip and real data, with the portrait row replaced
 * by a viewport holding the 3D Talos mark. The name and role are already
 * the hero's heading and role line, so the rows keep the base, the live
 * local time and the file count. The page's focal element.
 */
export function StationCard() {
  const files = String(projects.length).padStart(2, "0");

  return (
    <Outline
      as="section"
      aria-label="Operator card"
      data-boot-frame
      cuts={{ tr: 22, bl: 22 }}
      fill="panel"
      className="grid grid-cols-[2rem_minmax(0,1fr)]"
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
        <Outline
          cuts={{ tl: 12, br: 12 }}
          tone="steel"
          fill="void"
          className="aspect-[16/11] w-full"
        >
          <StationViewport
            poster={<StationPoster className="absolute inset-0 size-full" />}
          />
        </Outline>

        <div className="relative mt-6">
          <DataRows
            bootFrom={3}
            rows={[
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
          className="mt-4 grid gap-1 type-micro text-steel sm:flex sm:items-center sm:justify-between sm:gap-4"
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
        className="absolute top-10 -right-[7px] h-14 w-[3px] bg-bone"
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
