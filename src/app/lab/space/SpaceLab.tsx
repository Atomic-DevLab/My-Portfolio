"use client";

import { useEffect, useRef, useState } from "react";
import { loadFonts } from "@/components/space/kit";
import { openSpace } from "@/components/space/stage";
import { drawSheet, type SpaceContent } from "@/components/space/screens";
import { SHEETS } from "@/components/space/world";

/** Every screen of the space, flat, in its three colours as one: what
 *  screens.ts draws, before the space tilts and dims it. */
export function SheetsLab({ content }: { content: SpaceContent }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let gone = false;
    void (async () => {
      const fonts = await loadFonts();
      for (const id of SHEETS) {
        const sheet = await drawSheet(id, content, fonts, 1);
        const canvas = root.current?.querySelector<HTMLCanvasElement>(
          `[data-sheet="${id}"]`,
        );
        const pen = canvas?.getContext("2d");
        if (gone || !canvas || !pen) return;
        [canvas.width, canvas.height] = [sheet.width, sheet.height];
        pen.drawImage(sheet, 0, 0);
        // Red is ink, green is data: both are white in the space. Blue is
        // the signal.
        const image = pen.getImageData(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < image.data.length; i += 4) {
          const [ink, data, signal] = image.data.slice(i, i + 3);
          const white = Math.max(ink, data);
          image.data[i] = Math.max(white, signal);
          image.data[i + 1] = Math.max(white, signal * 0.22);
          image.data[i + 2] = Math.max(white, signal * 0.2);
        }
        pen.putImageData(image, 0, 0);
      }
    })();
    return () => {
      gone = true;
    };
  }, [content]);
  return (
    <div
      ref={root}
      className="grid grid-cols-2 items-start gap-4 bg-void py-stack lg:grid-cols-4"
    >
      {SHEETS.map((id) => (
        <figure key={id}>
          <canvas
            data-sheet={id}
            className="max-h-[60svh] max-w-full border border-line bg-panel"
          />
          <figcaption className="mt-1 type-micro text-steel">{id}</figcaption>
        </figure>
      ))}
    </div>
  );
}

/** The space alone, full screen: /lab/space?at=/work shows that station. */
export function SpaceLab({ content }: { content: SpaceContent }) {
  const root = useRef<HTMLDivElement>(null);
  const [note, setNote] = useState("opening");
  useEffect(() => {
    if (!root.current) return;
    const query = new URLSearchParams(location.search);
    const at = query.get("at") ?? "/";
    const space = openSpace(root.current, content, {
      path: at,
      still: false,
      debug: true,
      skip: query.get("skip")?.split(","),
      onReady: () => {
        space.show(false);
        setNote("ready");
      },
      onFailed: (reason) => setNote(`failed: ${reason}`),
      onStats: ({ fps, gpu, screens, scale }) =>
        setNote(
          `${fps.toFixed(0)} fps, gpu ${gpu.toFixed(1)} ms, ${screens} drawn, scale ${scale.toFixed(2)}`,
        ),
    });
    Object.assign(window, { space });
    return space.close;
  }, [content]);
  return (
    <>
      <div ref={root} className="fixed inset-0 z-50 bg-void" />
      <p id="note" className="fixed bottom-2 left-2 z-50 type-micro text-steel">
        {note}
      </p>
    </>
  );
}
