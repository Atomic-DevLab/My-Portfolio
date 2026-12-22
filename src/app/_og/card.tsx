import { ImageResponse } from "next/og";
import type { Plate } from "@/content/pages";
import { site } from "@/content/site";
import { lineWidth, titleFit, titleLines } from "@/lib/type-fit";
import { backdrop, color, fonts, initials } from "./assets";
import { Plate as MarkPlate } from "./mark";

/*
  The share image (Phase 9, D38): what a link to the site shows on
  LinkedIn, X, Discord or in a message. It is the page's own first screen
  in small: its set of screens in the space, the number and the label at
  the top, and the title like a poster's, with the lead under it. Built at
  build time from the same words as the page (src/content/pages.ts).
*/

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const MARGIN = 56;
const ROOM = size.width - 2 * MARGIN;
/** The second upright line, as on the pages (poster.css). */
const STEP = 176;
/** A title's largest size, in one line and in two: the picture needs room
 *  too. And how far apart its lines stand, in ems. */
const LARGEST = { one: 190, two: 152 };
const LINE = 0.77;

/** A title's lines, each where the page would put it (PosterTitle.tsx). */
function Title({ text, align }: { text: string; align: "step" | "end" }) {
  const lines = titleLines(text);
  const fontSize = Math.min(
    lines.length > 1 ? LARGEST.two : LARGEST.one,
    ROOM / titleFit(lines),
  );
  const line = (stroke: boolean) => (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        position: stroke ? "relative" : "absolute",
        top: 0,
        left: 0,
        fontSize,
        lineHeight: LINE,
        fontWeight: 900,
        // Under the letters, a dark edge that parts them from the picture.
        ...(stroke
          ? {
              color: color.void,
              WebkitTextStroke: `${fontSize * 0.07}px ${color.void}`,
            }
          : { color: color.bone }),
      }}
    >
      {lines.map((words, index) => {
        const free = ROOM - lineWidth(words) * fontSize;
        return (
          <div
            key={words}
            style={{
              display: "flex",
              // The letters carry a little space of their own.
              marginLeft:
                (align === "end" && index
                  ? free
                  : Math.min(index * STEP, free)) -
                fontSize * 0.026,
            }}
          >
            {words}
          </div>
        );
      })}
    </div>
  );
  return (
    <div style={{ display: "flex", position: "relative" }}>
      {line(true)}
      {line(false)}
    </div>
  );
}

/**
 * `space` names the picture behind the words: the page's own set. Home's
 * title is the name itself, so its corner says something else.
 */
export async function shareCard(plate: Plate, space: string) {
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
        padding: `${MARGIN - 8}px ${MARGIN}px ${MARGIN - 8}px`,
        backgroundColor: color.void,
        backgroundImage: `linear-gradient(to top, ${color.void} 6%, rgba(5, 5, 5, 0.66) 30%, rgba(5, 5, 5, 0) 62%), linear-gradient(to bottom, rgba(5, 5, 5, 0.92) 8%, rgba(5, 5, 5, 0) 34%), url(${await backdrop(space)})`,
        fontFamily: "Dossier",
        fontWeight: 300,
        textTransform: "uppercase",
        color: color.bone,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start" }}>
        <div
          style={{
            display: "flex",
            width: STEP,
            fontSize: 64,
            lineHeight: LINE,
            color: color.steel,
          }}
        >
          {plate.number}
        </div>
        <div style={{ display: "flex", flex: 1, fontSize: 21, marginTop: 4 }}>
          {`[ ${plate.label.join(" // ")} ]`}
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              marginRight: 20,
              fontSize: 21,
              lineHeight: 1.25,
            }}
          >
            <div style={{ display: "flex" }}>{first}</div>
            <div style={{ display: "flex", color: color.steel }}>{second}</div>
          </div>
          <MarkPlate width={76} height={52} cut={10}>
            {initials}
          </MarkPlate>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <Title text={plate.title} align={home ? "end" : "step"} />
        <div
          style={{
            display: "flex",
            marginTop: 30,
            marginLeft: STEP,
            maxWidth: 820,
            fontFamily: "Chakra Petch",
            fontWeight: 400,
            fontSize: 28,
            lineHeight: 1.35,
            textTransform: "none",
          }}
        >
          {plate.lead}
        </div>
      </div>
    </div>,
    { ...size, fonts: [...fonts] },
  );
}
