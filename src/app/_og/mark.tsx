import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { lineWidth } from "@/lib/type-fit";
import { color, fonts, initials } from "./assets";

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
  children,
}: {
  width: number;
  height: number;
  cut: number;
  children: ReactNode;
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
        fontFamily: "Dossier",
        fontWeight: 900,
        fontSize: (width * 0.76) / lineWidth(initials),
        lineHeight: 1,
        color: color.void,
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
      {children}
    </div>
  );
}

/**
 * `inset` leaves a margin of the void around the plate (a home-screen
 * icon is cropped to a rounded square by the phone, so it needs one).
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
      <Plate width={side} height={side} cut={Math.round(side * 0.22)}>
        {initials}
      </Plate>
    </div>,
    { width: px, height: px, fonts: [...fonts] },
  );
}
