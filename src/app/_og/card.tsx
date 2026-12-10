import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Plate } from "@/content/pages";
import { site } from "@/content/site";

/*
  The share image (Phase 9): what a link to the site shows on LinkedIn,
  X, Discord or in a message. One card in the dossier's look, built at
  build time from each page's plate (src/content/pages.ts):

    the bracket label, the title in a hairline box with one cut corner,
    the bone plate with the page number, the lead, and a footer of real
    data. (The site's giant outlined word is left out: Satori draws no
    text outlines.)

  Next.js renders it with Satori, which reads TTF fonts (not the site's
  woff2): the three faces are in ./fonts, under the SIL Open Font License.
  Colours come from the tokens in globals.css, read at build time, so the
  card never drifts from the site.
*/

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const root = join(process.cwd(), "src", "app");

const [michroma, saira, martian, css] = await Promise.all([
  readFile(join(root, "_og", "fonts", "Michroma-Regular.ttf")),
  readFile(join(root, "_og", "fonts", "Saira-Regular.ttf")),
  readFile(join(root, "_og", "fonts", "MartianMono-Regular.ttf")),
  readFile(join(root, "globals.css"), "utf8"),
]);

function token(name: string) {
  const match = new RegExp(`--color-${name}:\\s*([^;]+);`).exec(css);
  if (!match) throw new Error(`--color-${name} not found in globals.css`);
  return match[1].trim();
}

const color = {
  void: token("void"),
  panel: token("panel"),
  bone: token("bone"),
  steel: token("steel"),
  line: token("line"),
  lineStrong: token("line-strong"),
  signal: token("signal"),
};

const fonts = [
  {
    name: "Michroma",
    data: michroma,
    weight: 400 as const,
    style: "normal" as const,
  },
  {
    name: "Saira",
    data: saira,
    weight: 400 as const,
    style: "normal" as const,
  },
  {
    name: "Martian",
    data: martian,
    weight: 400 as const,
    style: "normal" as const,
  },
];

const initials = site.name
  .split(" ")
  .map((word) => word[0])
  .join("");

/** The title's size: as large as fits two lines of the box. */
function titleSize(title: string) {
  const longest = Math.max(...title.split(" ").map((word) => word.length));
  return Math.min(88, Math.floor(820 / (longest * 0.95)));
}

const CUT = 44;
const BOX = { width: 900, height: 236 };

/** A filled shape with one 45-degree cut, top right, like the site's. */
function Cut({
  width,
  height,
  cut,
}: {
  width: number;
  height: number;
  cut: number;
}) {
  return (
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
  );
}

export function shareCard(plate: Plate) {
  const fontSize = titleSize(plate.title);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: color.void,
        padding: "52px 64px 44px",
        position: "relative",
        fontFamily: "Saira",
        color: color.bone,
      }}
    >
      {/* Header: the label, and the mark with the name. */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: "Martian",
          fontSize: 20,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: color.steel,
        }}
      >
        <div style={{ display: "flex" }}>
          {`[ ${plate.label.join(" // ")} ]`}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", color: color.bone }}>{site.name}</div>
          <div
            style={{
              display: "flex",
              position: "relative",
              width: 52,
              height: 36,
              alignItems: "center",
              justifyContent: "center",
              color: color.void,
              fontSize: 20,
              letterSpacing: "0.06em",
            }}
          >
            <Cut width={52} height={36} cut={8} />
            {initials}
          </div>
        </div>
      </div>

      {/* The title box, its cut corner meeting the bone plate. */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          marginTop: 56,
        }}
      >
        <div
          style={{
            display: "flex",
            position: "relative",
            width: BOX.width,
            height: BOX.height,
            padding: "0 40px",
            alignItems: "center",
          }}
        >
          <svg
            width={BOX.width}
            height={BOX.height}
            viewBox={`0 0 ${BOX.width} ${BOX.height}`}
            style={{ position: "absolute", left: 0, top: 0 }}
          >
            <path
              d={`M0.75 0.75 H${BOX.width - CUT} L${BOX.width - 0.75} ${CUT} V${BOX.height - 0.75} H0.75 Z`}
              fill={color.panel}
              stroke={color.lineStrong}
              strokeWidth={1.5}
            />
          </svg>
          <div
            style={{
              display: "flex",
              fontFamily: "Michroma",
              fontSize,
              lineHeight: 1.12,
              textTransform: "uppercase",
              color: color.bone,
              maxWidth: BOX.width - 80,
            }}
          >
            {plate.title}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            position: "relative",
            alignItems: "center",
            justifyContent: "center",
            width: 196,
            height: 96,
            marginLeft: 12,
            color: color.void,
            fontFamily: "Martian",
            fontSize: 34,
            letterSpacing: "0.06em",
          }}
        >
          <Cut width={196} height={96} cut={16} />
          {plate.number}
        </div>
      </div>

      {/* The lead, in the operator's voice. */}
      <div
        style={{
          display: "flex",
          marginTop: 28,
          maxWidth: 940,
          fontSize: 27,
          lineHeight: 1.4,
          color: color.steel,
        }}
      >
        {plate.lead}
      </div>

      {/* Footer: real data, and the one red signal. */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "auto",
          paddingTop: 18,
          borderTop: `1.5px solid ${color.line}`,
          fontFamily: "Martian",
          fontSize: 18,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: color.steel,
        }}
      >
        <div style={{ display: "flex" }}>{`${site.role} // ${site.base}`}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              display: "flex",
              width: 12,
              height: 12,
              backgroundColor: color.signal,
            }}
          />
          <div style={{ display: "flex" }}>{site.github.label}</div>
        </div>
      </div>
    </div>,
    { ...size, fonts },
  );
}
