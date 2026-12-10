import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/content/site";

/*
  The MA mark as an app icon (Phase 9): the browser tab, bookmarks and a
  phone's home screen. The header's mark (BrandMark), drawn at a fixed
  size: bone, one cut corner, the initials in void. Colours come from the
  tokens in globals.css; the face is the mark's own, Martian Mono.
*/

const root = join(process.cwd(), "src", "app");
const [martian, css] = await Promise.all([
  readFile(join(root, "_og", "fonts", "MartianMono-Medium.ttf")),
  readFile(join(root, "globals.css"), "utf8"),
]);

function token(name: string) {
  const match = new RegExp(`--color-${name}:\s*([^;]+);`).exec(css);
  if (!match) throw new Error(`--color-${name} not found in globals.css`);
  return match[1].trim();
}

const initials = site.name
  .split(" ")
  .map((word) => word[0])
  .join("");

/**
 * `inset` leaves a margin of the void around the plate (a home-screen
 * icon is cropped to a rounded square by the phone, so it needs one).
 */
export function markIcon(px: number, inset = 0) {
  const bone = token("bone");
  const voidColor = token("void");
  const plate = px - inset * 2;
  const cut = Math.round(plate * 0.22);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: inset ? voidColor : "transparent",
      }}
    >
      <div
        style={{
          display: "flex",
          position: "relative",
          width: plate,
          height: plate,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg
          width={plate}
          height={plate}
          viewBox={`0 0 ${plate} ${plate}`}
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          <path
            d={`M0 0 H${plate - cut} L${plate} ${cut} V${plate} H0 Z`}
            fill={bone}
          />
        </svg>
        <div
          style={{
            display: "flex",
            fontFamily: "Martian",
            fontSize: Math.round(plate * 0.44),
            letterSpacing: "-0.02em",
            color: voidColor,
            WebkitTextStroke: `${Math.max(0.5, plate / 64)}px ${voidColor}`,
          }}
        >
          {initials}
        </div>
      </div>
    </div>,
    {
      width: px,
      height: px,
      fonts: [{ name: "Martian", data: martian, weight: 400, style: "normal" }],
    },
  );
}
