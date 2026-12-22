"use client";

import { useEffect, useRef, useState } from "react";
import { openSpace } from "@/components/space/stage";
import type { SpaceContent } from "@/components/space/screens";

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
