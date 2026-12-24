import type { Slot, TextureId } from "./world";

/*
  What the page and the space say to each other. The space runs in a
  worker (a second thread), so the two share no variables: they send
  messages. The canvas and the pictures are handed over, not copied.
*/

export type ToSpace =
  | {
      type: "start";
      canvas: OffscreenCanvas | HTMLCanvasElement;
      width: number;
      height: number;
      /** Pixels per CSS pixel. */
      ratio: number;
      /** A small screen: fewer screens, lighter blur. */
      small: boolean;
      still: boolean;
      path: string;
      debug: boolean;
      /** Layers to leave out, to measure what each one costs. */
      skip?: readonly string[];
    }
  | { type: "texture"; id: TextureId; bitmap: ImageBitmap }
  /** The home page's 3D head: its packed shape and its two maps. */
  | { type: "figure"; shape: ArrayBuffer; maps: readonly ImageBitmap[] }
  | { type: "size"; width: number; height: number; ratio: number }
  /** Where the page keeps room for its screens, and where its text is: the
   *  opening's words, the sections, the last line and the data. */
  | { type: "page"; slot: Slot | null; text: readonly (Slot | null)[] }
  /** The archive's current file: its object stands there. */
  | { type: "file"; path: string }
  /** The visitor points at a link to this page: its screens light up. */
  | { type: "look"; path: string | null }
  /** The phone menu is open: the camera steps back from the page's set. */
  | { type: "back"; on: boolean }
  /**
   * The page shows the space from now on. `waiting`: behind the intro's
   * box, so the camera creeps in from far away until `go`.
   */
  | { type: "show"; waiting: boolean }
  /**
   * Fly to a page's station; `form` is when its screens start to form.
   * `words`: the page's text is on screen already, so its room is dark for
   * the whole flight, not only as the camera arrives.
   */
  | {
      type: "go";
      path: string;
      seconds: number;
      form: number;
      words?: boolean;
    }
  | { type: "scroll"; y: number }
  | { type: "pointer"; x: number; y: number }
  | { type: "run"; on: boolean }
  | { type: "still"; on: boolean }
  | { type: "slow"; factor: number };

export type FromSpace =
  /** Everything the page's own set needs is here: `show` me any time. */
  | { type: "ready" }
  /** The first pictures since `show` are on the screen. */
  | { type: "shown" }
  | { type: "failed"; reason: string }
  | { type: "stats"; fps: number; gpu: number; screens: number; scale: number };
