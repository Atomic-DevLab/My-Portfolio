import { ImageResponse } from "next/og";
import type { Plate } from "@/content/pages";
import { site } from "@/content/site";
import { setLine } from "@/lib/type-fit";
import { backdrop, color, fonts } from "./assets";
import { Lettering } from "./lettering";
import { Plate as MarkPlate } from "./mark";

/*
  The share image (Phase 9, D39): what a link to the site shows on
  LinkedIn, X, Discord or in a message. It is the page's own title card in
  small: its set of screens in the space, and across it the title in one
  line, on its hairline, with the credits below. Built at build time from
  the same words as the page (src/content/pages.ts).
*/

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const MARGIN = 56;
const ROOM = size.width - 2 * MARGIN;
/** A title's largest size: the picture needs room too. */
const LARGEST = 118;
/** The second upright line, as on the pages (poster.css). */
const STEP = 330;
/**
 * Behind the small words the picture goes dark, soft at the edges: the pages'
 * `soft-dark` utility, in what the image renderer can draw.
 */
const softDark = {
  backgroundColor: "rgba(5, 5, 5, 0.9)",
  boxShadow: "0 0 28px 18px rgba(5, 5, 5, 0.9)",
};

/** In one line across the picture, with a dark edge under the letters that
 *  parts them from it. */
function Title({ text }: { text: string }) {
  return (
    <div style={{ display: "flex" }}>
      <Lettering
        text={text}
        size={Math.min(LARGEST, ROOM / setLine(text, "built").width)}
        fill={color.bone}
        edge={0.03}
        edgeColor={color.void}
      />
    </div>
  );
}

/**
 * `space` names the picture behind the words: the page's own set. Home's
 * title is the name itself, so its corner says something else.
 */
export function shareCard(plate: Plate, space: string) {
  const home = plate.title === site.name;
  const [first, second] = home
    ? [site.role, site.base]
    : [site.name, site.role];
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: `${MARGIN - 8}px ${MARGIN}px ${MARGIN}px`,
        backgroundColor: color.void,
        backgroundImage: `linear-gradient(to top, ${color.void} 22%, rgba(5, 5, 5, 0.62) 44%, rgba(5, 5, 5, 0) 66%), linear-gradient(to bottom, rgba(5, 5, 5, 0.92) 4%, rgba(5, 5, 5, 0) 26%), url(${backdrop(space)})`,
        fontFamily: "Orbitron",
        fontSize: 18,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        color: color.bone,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", ...softDark }}>
          <MarkPlate width={76} height={52} cut={10} />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginLeft: 20,
              lineHeight: 1.3,
            }}
          >
            <div style={{ display: "flex" }}>{first}</div>
            <div style={{ display: "flex", color: color.steel }}>{second}</div>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 52,
            letterSpacing: 0,
            lineHeight: 0.8,
            color: color.steel,
            ...softDark,
          }}
        >
          {plate.number}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <Title text={plate.title} />
        <div
          style={{
            display: "flex",
            position: "relative",
            height: 2,
            marginTop: 26,
            marginBottom: 26,
            backgroundColor: color.line,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -1,
              left: 0,
              width: 72,
              height: 4,
              backgroundColor: color.signal,
            }}
          />
        </div>
        <div style={{ display: "flex" }}>
          <div style={{ display: "flex", width: STEP, color: color.steel }}>
            {`[ ${plate.label[0]} ]`}
          </div>
          <div
            style={{
              display: "flex",
              flex: 1,
              fontSize: 22,
              letterSpacing: "0.05em",
              lineHeight: 1.55,
              // No last line with one word left on it.
              textWrap: "balance",
              textTransform: "none",
            }}
          >
            {/* Home's three short sentences have a line each, as there. */}
            {home ? (
              <div style={{ display: "flex", flexDirection: "column" }}>
                {plate.lead.split(/(?<=\.) /).map((sentence) => (
                  <div key={sentence} style={{ display: "flex" }}>
                    {sentence}
                  </div>
                ))}
              </div>
            ) : (
              plate.lead
            )}
          </div>
        </div>
      </div>
    </div>,
    { ...size, fonts },
  );
}
