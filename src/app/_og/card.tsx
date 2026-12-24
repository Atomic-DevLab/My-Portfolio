import { ImageResponse } from "next/og";
import type { Plate } from "@/content/pages";
import { site } from "@/content/site";
import { titleLines } from "@/lib/type-fit";
import { backdrop, color, fonts } from "./assets";
import { Lettering, widthOf } from "./lettering";
import { Plate as MarkPlate } from "./mark";

/*
  The share image (Phase 9, D42): what a link to the site shows on
  LinkedIn, X, Discord or in a message. It is the page's own first screen in
  small: the words on the left half, and on the right the ring with the
  page's object. Home is set as its page is, with the head above the name.
  Built at build time from the same words as the page (src/content/pages.ts).
*/

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const MARGIN = 56;
const ROOM = size.width - 2 * MARGIN;
/** The words' half. The ring starts right of it (build-posters, SHARE). */
const HALF = 560;
/** The largest type a title gets, in one line and in two. */
const LARGEST = [132, 92];

/** As large as its longest line allows. */
function Title({ lines, room }: { lines: string[]; room: number }) {
  const widest = Math.max(...lines.map((line) => widthOf(line, "title")));
  const type = Math.min(LARGEST[lines.length - 1] ?? LARGEST[1], room / widest);
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {lines.map((line, index) => (
        <div
          key={line}
          style={{ display: "flex", marginTop: index ? type * 0.34 : 0 }}
        >
          <Lettering text={line} size={type} fill={color.bone} />
        </div>
      ))}
    </div>
  );
}

/** The MA mark, with two short lines beside it. */
function Sender({ first, second }: { first: string; second: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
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
  );
}

function Lead({ text, room }: { text: string; room: number }) {
  return (
    <div
      style={{
        display: "flex",
        width: room,
        fontFamily: "Jura",
        fontSize: 25,
        letterSpacing: "0.02em",
        lineHeight: 1.45,
        // No last line with one word left on it.
        textWrap: "balance",
        textTransform: "none",
      }}
    >
      {text}
    </div>
  );
}

/** The thin line under a home title, with the site's red start. */
function Rule() {
  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        height: 2,
        marginTop: 34,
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
  );
}

/** `space` names the picture behind the words: the page's own ring. */
export function shareCard(plate: Plate, space: string) {
  const home = plate.title === site.name;
  // Under the words the picture is black: nothing is read on top of it.
  const dark = home
    ? `linear-gradient(to top, ${color.void} 34%, rgba(5, 5, 5, 0) 46%)`
    : `linear-gradient(to right, ${color.void} 44%, rgba(5, 5, 5, 0) 58%)`;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: MARGIN,
        backgroundColor: color.void,
        backgroundImage: `${dark}, url(${backdrop(space)})`,
        fontFamily: "Orbitron",
        fontSize: 18,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        color: color.bone,
      }}
    >
      <Sender
        first={home ? site.role : site.name}
        second={home ? site.base : site.role}
      />
      {home ? (
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Title lines={[plate.title]} room={ROOM} />
          <Rule />
          <Lead text={plate.lead} room={ROOM} />
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{ display: "flex", marginBottom: 30, color: color.steel }}
          >
            {`[ ${plate.label[0]} ]`}
          </div>
          <Title lines={titleLines(plate.title)} room={HALF} />
          <div style={{ display: "flex", marginTop: 34 }}>
            <Lead text={plate.lead} room={HALF - 40} />
          </div>
        </div>
      )}
    </div>,
    { ...size, fonts },
  );
}
