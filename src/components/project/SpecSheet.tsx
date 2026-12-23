import { Barcode, DotMatrix } from "@/components/frames/Marks";
import { Outline } from "@/components/frames/Outline";
import { DataRows } from "@/components/panels/DataRows";
import { categories } from "@/content/projects";
import { cn } from "@/lib/cn";
import type { Project } from "@/lib/types";
import { bootAt } from "@/lib/choreography";

/**
 * A file's spec sheet (D26), the T-012 ID card applied to a project: a
 * side strip with the file ID, the facts as data rows, a dot field, the
 * file's barcode and its serial.
 */
export function SpecSheet({
  project,
  className,
}: {
  project: Project;
  className?: string;
}) {
  return (
    <Outline
      as="section"
      aria-label="File details"
      data-boot-frame
      cuts={{ tr: 18, bl: 18 }}
      tone="steel"
      fill="panel"
      heavy="top"
      className={cn("grid grid-cols-[2rem_minmax(0,1fr)]", className)}
    >
      <div
        aria-hidden="true"
        data-boot-flick
        className="flex items-center justify-center border-r border-line py-6"
      >
        <span className="hud-vertical type-micro whitespace-nowrap text-steel">
          {`${project.fileId} // ${categories[project.category]} // ${project.year}`}
        </span>
      </div>
      <div className="p-panel">
        <p
          aria-hidden="true"
          data-boot-flick
          style={bootAt(1)}
          className="type-label text-steel"
        >
          [ Spec // {project.fileId} ]
        </p>
        <DataRows
          className="mt-5"
          bootFrom={2}
          rows={[
            ["Role", project.role],
            ["Year", project.year],
            ["Type", categories[project.category]],
            ["Focus", project.tools.join(", "), "below"],
          ]}
        />
        <div
          aria-hidden="true"
          data-boot-flick
          style={bootAt(7)}
          className="mt-5 flex items-end justify-between gap-4"
        >
          <DotMatrix cols={8} rows={3} gap={7} className="text-line-strong" />
          <div className="grid justify-items-end gap-1.5">
            <Barcode value={project.fileId} height={18} className="text-bone" />
            <span className="text-end type-micro text-steel">
              Serial ::{" "}
              <span className="whitespace-nowrap">
                {project.fileId}-{project.year}
              </span>
            </span>
          </div>
        </div>
      </div>
      <span
        aria-hidden="true"
        className="absolute top-8 -right-[9px] h-20 w-[5px] bg-bone"
      />
    </Outline>
  );
}
