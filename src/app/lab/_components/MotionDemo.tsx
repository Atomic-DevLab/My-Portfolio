"use client";

import { useState } from "react";
import { Frame } from "@/components/frames/Frame";
import { chamfer } from "@/components/frames/tokens";
import { DecodeText } from "@/components/motion/DecodeText";
import { MotionToggle } from "@/components/motion/MotionToggle";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { previewCut } from "@/lib/cut-store";
import { INTRO_KEY } from "@/lib/intro-script";
import { prefersReducedMotion } from "@/lib/motion-preference";

/** Plays a scene cut over the lab, unless motion is reduced (no cut then). */
function playCut(kind: "full" | "short") {
  if (prefersReducedMotion()) return;
  previewCut(kind, kind === "full" ? "/work/nexus" : "/work");
}

/** The intro shows once per session: forget that it played, then reload. */
function replayIntro() {
  try {
    sessionStorage.removeItem(INTRO_KEY);
  } catch {
    // Storage blocked: the intro cannot play at all.
  }
  location.reload();
}

/** Remounts the specimens on Replay, so their entrances run again. */
export function MotionDemo() {
  const [run, setRun] = useState(0);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-6">
        <Button variant="outline" onClick={() => setRun((count) => count + 1)}>
          Replay
        </Button>
        <Button variant="outline" onClick={replayIntro}>
          Replay intro
        </Button>
        <Button variant="outline" onClick={() => playCut("full")}>
          Play full cut
        </Button>
        <Button variant="outline" onClick={() => playCut("short")}>
          Play short cut
        </Button>
        <MotionToggle />
      </div>
      <div key={run} className="mt-8 grid gap-8 md:grid-cols-2">
        <Frame
          shape={{ cuts: { tl: chamfer.md, br: chamfer.md } }}
          className="p-6"
        >
          <Label parts={[<DecodeText key="id" text="File MA-007" />, "2026"]} />
          <p className="mt-3 type-body text-steel">
            The outline traces itself in, and the file ID decodes from random
            glyphs.
          </p>
        </Frame>
        <Frame
          shape={{
            cuts: { br: chamfer.xl },
            bars: [{ edge: "top", length: 64 }],
          }}
          className="p-6"
        >
          <Label parts={["Dossier", "2026"]} />
          <p className="mt-3 type-body text-steel">
            Bars fade in after the line. With reduced motion, both frames appear
            already drawn and the label is plain text.
          </p>
        </Frame>
      </div>
    </div>
  );
}
