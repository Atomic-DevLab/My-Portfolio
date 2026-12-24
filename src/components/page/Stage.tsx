import type { ReactNode } from "react";
import { SolidStill } from "@/components/space/SolidStill";
import { stationFor } from "@/components/space/world";
import { cn } from "@/lib/cn";
import { PageHead, type PageHeadProps } from "./PageHead";

/**
 * Every inner page's first screen (D42, poster.css `.stage`): all that is
 * read or used stands on the left, and on the right hangs one ring with the
 * page's own object in it, made of chrome and live (src/components/space).
 * Nothing crosses the middle, so words never lie on a picture. On a narrow
 * screen the object stands above the words.
 *
 * `children` is what the page is for, right under its title: the form, the
 * archive, a file's facts. `inside` is what stands in the ring where there
 * is no object.
 */
export function Stage({
  path,
  plate,
  inside,
  children,
}: {
  path: string;
  plate: PageHeadProps;
  inside?: ReactNode;
  children?: ReactNode;
}) {
  const { id, figure: solid } = stationFor(path);
  /** On a narrow screen nothing hangs here. */
  const wide = !solid || solid.wide;
  return (
    <div data-form-plane="top" className="stage">
      <div
        aria-hidden="true"
        data-space-slot
        className={cn("stage-slot", wide && "stage-slot-wide")}
      >
        {!wide && <SolidStill of={id} />}
        {inside}
      </div>
      <div data-space-text="words" className="stage-words">
        <PageHead {...plate} />
        {children && <div className="stage-opening">{children}</div>}
      </div>
    </div>
  );
}
