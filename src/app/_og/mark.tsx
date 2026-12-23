import { ImageResponse } from "next/og";
import { setLine } from "@/lib/type-fit";
import { color, initials } from "./assets";
import { Lettering } from "./lettering";

/*
  The MA mark as an app icon (Phase 9): the browser tab, bookmarks and a
  phone's home screen. The header's mark (BrandMark), drawn at a fixed
  size: bone, one cut corner, the initials in void.
*/

/** The mark's plate, with the initials as large as they fit. */
export function Plate({
  width,
  height,
  cut,
  text = initials,
}: {
  width: number;
  height: number;
  cut: number;
  text?: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width,
        height,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <path
          d={`M0 0 H${width - cut} L${width} ${cut} V${height} H0 Z`}
          fill={color.bone}
        />
      </svg>
      <Lettering
        text={text}
        size={(width * 0.76) / setLine(text, "built").width}
        fill={color.void}
      />
    </div>
  );
}

/**
 * `inset` leaves a margin of the void around the plate (a home-screen
 * icon is cropped to a rounded square by the phone, so it needs one). A
 * browser tab's icon shows the first initial alone: a tab is 16 pixels high,
 * and two letters would be a blur there. (favicon.ico is the same drawing.)
 */
export function markIcon(px: number, inset = 0) {
  const side = px - inset * 2;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: inset ? color.void : "transparent",
      }}
    >
      <Plate
        width={side}
        height={side}
        cut={Math.round(side * 0.22)}
        text={px < 64 ? initials[0] : initials}
      />
    </div>,
    { width: px, height: px },
  );
}
