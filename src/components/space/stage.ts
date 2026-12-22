import { figure, pictures } from "./pictures";
import type { FromSpace, ToSpace } from "./protocol";
import { drawSheet, type SpaceContent } from "./screens";
import {
  SHEETS,
  stationFor,
  type PictureId,
  type SheetId,
  type Slot,
  type TextureId,
} from "./world";

/*
  The page's side of the space: opens it, draws its screens and tells it
  what the visitor does. Everything here runs in small steps between the
  page's own work, so the page is never held up by its backdrop.
*/

export type SpaceHandle = {
  send: (message: ToSpace) => void;
  /** It is on screen from now on; before this it draws nothing. */
  show: (waiting: boolean) => void;
  /** Flies to a page that is still to come: its scroll starts at the top. */
  go: (path: string, seconds: number, form: number, words?: boolean) => void;
  /** The page is in: measure where its set and its text are. */
  land: () => void;
  close: () => void;
};

export type SpaceOptions = {
  path: string;
  still: boolean;
  debug?: boolean;
  skip?: readonly string[];
  /** It can be shown: the page's own set is complete. */
  onReady: () => void;
  /** Every screen and picture there will be is in, after onReady. */
  onComplete?: () => void;
  /** It is on the screen. */
  onShown?: () => void;
  onFailed: (reason: string) => void;
  onStats?: (stats: Extract<FromSpace, { type: "stats" }>) => void;
};

/** Lets the browser do anything more important first. */
const idle = () =>
  new Promise<void>((resolve) => {
    if ("requestIdleCallback" in window)
      requestIdleCallback(() => resolve(), { timeout: 250 });
    else setTimeout(resolve, 30);
  });

const rectOf = (element: Element): Slot => {
  const r = element.getBoundingClientRect();
  return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height };
};

/** The visible elements that match: hidden pages stay mounted (D16). */
const shown = (selector: string) =>
  [...document.querySelectorAll(selector)].filter(
    (element) => element.getClientRects().length > 0,
  );

/** The opening's words, the sections below them, the last line, and the
 *  home page's data. */
function textRects(): (Slot | null)[] {
  const at = (selector: string) => shown(selector).map(rectOf)[0] ?? null;
  return [
    at('[data-space-text="words"]'),
    at('[data-space-text="sections"]'),
    at('[data-space-text="ending"]'),
    at('[data-space-text="data"]'),
  ];
}

function connect(reply: (message: FromSpace) => void) {
  const canvas = document.createElement("canvas");
  if ("transferControlToOffscreen" in canvas && "Worker" in window) {
    const worker = new Worker(new URL("./space.worker.ts", import.meta.url), {
      type: "module",
      name: "space",
    });
    worker.onmessage = (event: MessageEvent<FromSpace>) => reply(event.data);
    worker.onerror = (event) =>
      reply({ type: "failed", reason: event.message ?? "worker" });
    return {
      canvas,
      surface: () => canvas.transferControlToOffscreen(),
      send: (message: ToSpace, handed: Transferable[] = []) =>
        worker.postMessage(message, handed),
      close: () => worker.terminate(),
    };
  }
  // No worker canvas (older Safari): the same engine, on the page's thread.
  const host = import("./host").then(({ createHost }) => createHost(reply));
  return {
    canvas,
    surface: () => canvas,
    send: (message: ToSpace) => void host.then((receive) => receive(message)),
    close: () => {},
  };
}

export function openSpace(
  root: HTMLElement,
  content: SpaceContent,
  options: SpaceOptions,
): SpaceHandle {
  let closed = false;
  const link = connect((message) => {
    if (closed) return;
    if (message.type === "ready") options.onReady();
    else if (message.type === "shown") options.onShown?.();
    else if (message.type === "failed") options.onFailed(message.reason);
    else options.onStats?.(message);
  });
  link.canvas.className = "size-full";
  root.append(link.canvas);

  const small = matchMedia("(max-width: 63.99rem), (pointer: coarse)").matches;
  // The head's own still is made at the sharpest there is.
  const finest = options.skip?.includes("alone") ? 4 : small ? 1.4 : 1.5;
  const size = () => ({
    width: root.clientWidth,
    height: root.clientHeight,
    ratio: Math.min(devicePixelRatio, finest),
  });
  const surface = link.surface();
  link.send(
    {
      type: "start",
      canvas: surface,
      ...size(),
      small,
      still: options.still,
      path: options.path,
      debug: options.debug ?? false,
      skip: options.skip,
    },
    surface instanceof HTMLCanvasElement ? [] : [surface],
  );

  // While the camera flies to a page that has not rendered yet, the old
  // page's scroll and layout mean nothing to it.
  let between = false;
  const measure = () => {
    if (between) return;
    const [slot] = shown("[data-space-slot]");
    link.send({
      type: "page",
      slot: slot ? rectOf(slot) : null,
      text: textRects(),
    });
    link.send({ type: "scroll", y: scrollY });
  };

  /* --- The screens, one at a time, the page's own first -------------- */
  const hand = (id: TextureId, bitmap: ImageBitmap) => {
    if (closed) bitmap.close();
    else link.send({ type: "texture", id, bitmap }, [bitmap]);
  };
  const station = stationFor(options.path);
  const needed = new Set<TextureId>([
    ...station.pieces.map((piece) => piece.show),
    ...station.edges.map((piece) => piece.show),
  ]);
  const first = <T extends TextureId>(ids: readonly T[]) => [
    ...ids.filter((id) => needed.has(id)),
    ...ids.filter((id) => !needed.has(id)),
  ];

  const drawSheets = async () => {
    const css = getComputedStyle(document.documentElement);
    const family = (name: string) =>
      css.getPropertyValue(`--font-${name}`) || "sans-serif";
    const fonts = {
      display: { family: family("dossier"), weight: 900 },
      label: { family: family("dossier"), weight: 500 },
      body: { family: family("chakra"), weight: 400 },
      code: { family: family("martian"), weight: 400 },
    };
    await Promise.all(
      Object.values(fonts).map(({ family, weight }) =>
        document.fonts.load(`${weight} 20px ${family}`).catch(() => []),
      ),
    );
    for (const id of first<SheetId>(SHEETS)) {
      await idle();
      if (closed) return;
      hand(id, await drawSheet(id, content, fonts, small ? 0.5 : 1));
    }
  };

  const loadPictures = async () => {
    for (const id of first<PictureId>(["dossier", "akira", "views"])) {
      if (closed) return;
      try {
        const blob = await (await fetch(pictures[id])).blob();
        // Its colours are already multiplied by its matte (build-assets.mjs).
        hand(id, await createImageBitmap(blob, { premultiplyAlpha: "none" }));
      } catch {
        // Without the picture its screen simply stays away.
      }
    }
  };
  const loadFigure = async () => {
    const maps = small ? figure.mapsSmall : figure.maps;
    try {
      const [shape, ...bitmaps] = await Promise.all([
        fetch(figure.shape).then((file) => file.arrayBuffer()),
        ...maps.map(async (map) =>
          // Numbers, not a picture: the browser must not correct them.
          createImageBitmap(await (await fetch(map)).blob(), {
            premultiplyAlpha: "none",
            colorSpaceConversion: "none",
          }),
        ),
      ]);
      if (!closed)
        link.send({ type: "figure", shape, maps: bitmaps }, [
          shape,
          ...bitmaps,
        ]);
    } catch {
      // Without it the still in the page stays (or nothing: decoration).
    }
  };

  // The head belongs to one page. That page needs it to be complete; from
  // any other page it is fetched last, for a flight there.
  const own = station.figure ? loadFigure() : null;
  void Promise.all([drawSheets(), loadPictures(), own]).then(() => {
    if (closed) return;
    options.onComplete?.();
    if (!own) void idle().then(loadFigure);
  });

  /* --- What the visitor does ----------------------------------------- */
  let moved: PointerEvent | null = null;
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    if (!moved)
      requestAnimationFrame(() => {
        if (moved)
          link.send({
            type: "pointer",
            x: (moved.clientX / innerWidth) * 2 - 1,
            y: 1 - (moved.clientY / innerHeight) * 2,
          });
        moved = null;
      });
    moved = event;
  };
  const onScroll = () => {
    if (!between) link.send({ type: "scroll", y: scrollY });
  };
  // Pointing at a link (or reaching it with the keyboard) shows where it
  // leads: that page's screens light up on the wall.
  let looked: string | null = null;
  const onLook = (event: Event) => {
    if (event instanceof PointerEvent && event.pointerType === "touch") return;
    const at =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>('a[href^="/"]')
        : null;
    const path = at && at.pathname !== location.pathname ? at.pathname : null;
    if (path === looked || between) return;
    looked = path;
    link.send({ type: "look", path });
  };
  const onVisible = () => link.send({ type: "run", on: !document.hidden });
  const resized = new ResizeObserver(() => {
    link.send({ type: "size", ...size() });
    measure();
  });
  addEventListener("pointermove", onPointer, { passive: true });
  addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("pointerover", onLook, { passive: true });
  document.addEventListener("focusin", onLook);
  document.addEventListener("visibilitychange", onVisible);
  resized.observe(root);
  measure();

  return {
    send: (message) => link.send(message),
    show: (waiting) => link.send({ type: "show", waiting }),
    go(path, seconds, form, words = false) {
      between = true;
      looked = null;
      link.send({ type: "go", path, seconds, form, words });
    },
    land() {
      between = false;
      measure();
    },
    close() {
      closed = true;
      removeEventListener("pointermove", onPointer);
      removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerover", onLook);
      document.removeEventListener("focusin", onLook);
      document.removeEventListener("visibilitychange", onVisible);
      resized.disconnect();
      link.close();
      link.canvas.remove();
    },
  };
}
