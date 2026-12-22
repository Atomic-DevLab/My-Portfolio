import { Kit, type Fonts, type Point } from "./kit";
import { onSheet, PACKED } from "./shards";
import { SHEET_SIZE, stations, type SheetId, type StationId } from "./world";
import { TALOS_SHARDS } from "../three/station-point/talos-shards";

/*
  The screens that hang in the space, drawn on a canvas in the visitor's
  browser: no download, and sharp at any size. Every word and number on
  them is real content (the archive, the log, code from the projects),
  passed in by the root layout. They are decoration, though: the page's
  HTML says the same things in plain words, and the space is hidden from
  screen readers.
*/

export type SpaceContent = {
  serial: string;
  base: string;
  zone: string;
  /** The base's offset from UTC, in hours. */
  offset: number;
  year: number;
  files: readonly {
    slug: string;
    id: string;
    title: string;
    kind: string;
    year: number;
    tools: readonly string[];
  }[];
  log: readonly { when: string; text: string }[];
  http: string;
  source: string;
  /** What Nexus is made of: the way in, then what it serves. */
  layers: {
    way: readonly string[];
    serves: readonly string[];
  };
  channels: readonly { label: string; value: string }[];
};

type Draw = (kit: Kit, content: SpaceContent) => void;

const pad = (value: number) => String(value).padStart(2, "0");

const code = (
  kit: Kit,
  text: string,
  x: number,
  y: number,
  size: number,
  leading: number,
  end: number,
) => {
  text.split("\n").forEach((line, i) => {
    const at = y + i * leading;
    kit.text(pad(i + 1), x, at, {
      font: "code",
      size: size * 0.82,
      strength: 0.42,
    });
    // The first word of a line leads, the rest is quieter.
    const [, indent, head = "", rest = ""] =
      /^(\s*)(\S+)?(.*)$/.exec(line) ?? [];
    const start = x + size * 2.4 + indent.length * size * 0.64;
    const font = "code";
    const width = head ? kit.text(head, start, at, { font, size }) : 0;
    if (rest)
      kit.text(
        kit.fit(rest, end - start - width, { font, size }),
        start + width,
        at,
        { font, size, strength: 0.66 },
      );
  });
};

/** One portrait frame: cut corners, a stepped foot, a heavy side bar. */
const portrait = (
  kit: Kit,
  x: number,
  y: number,
  side: -1 | 1,
  label: string,
  chip: string,
) => {
  const w = 384;
  const h = 312;
  const cut = 32;
  const right = side === 1;
  const flip = (points: Point[]): Point[] =>
    right ? points : points.map(([px, py]) => [2 * x + w - px, py]);
  const shape = flip([
    [x + cut, y],
    [x + w, y],
    [x + w, y + h],
    [x + w - 16, y + h],
    [x + w - 30, y + h - 13],
    [x + 42, y + h - 13],
    [x + 28, y + h],
    [x, y + h],
    [x, y + cut],
  ]);
  kit.line(shape, { width: 4, close: true });
  kit.fill(
    flip([
      [x + w, y + 34],
      [x + w + 12, y + 22],
      [x + w + 12, y + h - 26],
      [x + w, y + h - 26],
    ]),
  );
  kit.corners(x + 30, y + 36, w - 60, h - 86, 9);
  kit.text(label, x + 14, y + h + 46, { size: 27, track: 0.1 });
  kit.chip(chip, x + 14, y + h + 92, 23);
};

const draw: Record<SheetId, Draw> = {
  frames(kit) {
    portrait(kit, 58, 52, 1, "VIEW//01", "BACK");
    portrait(kit, 570, 52, -1, "VIEW//02", "SIDE");
    portrait(kit, 58, 564, 1, "VIEW//03", "FRONT");
    portrait(kit, 570, 564, -1, "VIEW//04", "SIDE");
  },

  intel(kit, { log }) {
    kit.panel(56, 60, 912, 520, { step: 66, weight: 20 });
    kit.rect(28, 214, 7, 128);
    kit.text("INTEL", 104, 158, { font: "display", size: 50 });
    kit.text(log[1].when, 960, 106, { size: 36, align: "right", track: 0.1 });
    const end = kit.wrap(log[1].text, 104, 246, 780, 46, { size: 29 });
    kit.wrap(log[2].text, 104, end + 74, 780, 46, { size: 29, strength: 0.78 });
  },

  log(kit, { log }) {
    kit.glass(
      [
        [40, 40],
        [984, 40],
        [984, 728],
        [40, 728],
      ],
      0.86,
    );
    let y = 104;
    for (const entry of log) {
      kit.rect(52, y - 32, 8, 104);
      kit.text(entry.when.toUpperCase(), 92, y, { size: 36, track: 0.12 });
      y =
        kit.wrap(entry.text, 92, y + 48, 850, 40, { size: 26, strength: 0.8 }) +
        76;
    }
    kit.line(
      [
        [52, 716],
        [560, 716],
      ],
      { width: 3 },
    );
    kit.fill([
      [560, 707],
      [920, 707],
      [902, 725],
      [560, 725],
    ]);
  },

  files(kit, { files }) {
    kit.window(44, 44, 1064, 680, "ARCHIVE", `${pad(files.length)} FILES`);
    files.forEach((file, i) => {
      const y = 134 + i * 184;
      const lit = i === 0;
      if (lit) {
        kit.fill([
          [76, y],
          [1076, y],
          [1076, y + 122],
          [1046, y + 152],
          [76, y + 152],
        ]);
      } else
        kit.line(
          [
            [76, y - 16],
            [1076, y - 16],
          ],
          { width: 2, strength: 0.5 },
        );
      const layer = lit ? "black" : "data";
      kit.text(file.id, 104, y + 46, {
        size: 27,
        layer,
        strength: 0.75,
        track: 0.1,
      });
      kit.text(file.title.toUpperCase(), 104, y + 112, {
        font: "display",
        size: 54,
        layer,
      });
      kit.text(`${file.kind.toUpperCase()} // ${file.year}`, 1046, y + 46, {
        size: 25,
        layer,
        align: "right",
        strength: 0.75,
      });
      if (lit) kit.rect(1012, y + 78, 34, 34, "signal");
    });
  },

  http(kit, { http }) {
    kit.window(44, 44, 936, 616, "NEXUS", "EXCHANGE.HTTP");
    code(kit, http, 88, 164, 29, 51, 950);
    kit.rect(60, 352, 9, 30, "signal");
  },

  source(kit, { source }) {
    kit.window(44, 44, 936, 552, "THE DOSSIER", "SITE.TS");
    code(kit, source, 88, 168, 30, 55, 950);
  },

  links(kit, { files }) {
    // Which tool went into which file: one curve for each real use.
    const tools = [...new Set(files.flatMap((file) => file.tools))].slice(
      0,
      16,
    );
    const left = (i: number) => 112 + i * (704 / Math.max(1, tools.length - 1));
    const right = (i: number) => 204 + i * 236;
    kit.glass(
      [
        [40, 40],
        [1112, 40],
        [1112, 856],
        [40, 856],
      ],
      0.9,
    );
    files.forEach((file, i) => {
      for (const tool of file.tools) {
        const from = tools.indexOf(tool);
        if (from < 0) continue;
        kit.c.beginPath();
        kit.c.moveTo(478, left(from) - 8);
        kit.c.bezierCurveTo(640, left(from) - 8, 590, right(i), 764, right(i));
        kit.c.lineWidth = 2.5;
        kit.c.strokeStyle = i === 0 ? "rgb(235,0,0)" : "rgb(130,0,0)";
        kit.c.stroke();
      }
    });
    tools.forEach((tool, i) => {
      kit.text(
        tool.length > 22 ? `${tool.slice(0, 21)}…` : tool,
        452,
        left(i),
        { font: "body", size: 25, align: "right", strength: 0.85 },
      );
      kit.rect(468, left(i) - 13, 10, 10);
    });
    files.forEach((file, i) => {
      const y = right(i);
      const lit = i === 0;
      const shape: Point[] = [
        [764, y - 58],
        [1064, y - 58],
        [1096, y - 26],
        [1096, y + 58],
        [764, y + 58],
      ];
      if (lit) kit.fill(shape);
      else kit.line(shape, { width: 3, close: true });
      kit.text(file.id, 788, y - 14, {
        size: 25,
        layer: lit ? "black" : "data",
        track: 0.1,
      });
      kit.text(file.title.toUpperCase(), 788, y + 32, {
        font: "display",
        size: 25,
        layer: lit ? "black" : "data",
      });
      kit.rect(752, y - 7, 14, 14, "signal");
    });
    kit.line(
      [
        [40, 40],
        [420, 40],
      ],
      { width: 3 },
    );
    kit.fill([
      [40, 40],
      [240, 40],
      [226, 54],
      [40, 54],
    ]);
    kit.line(
      [
        [700, 856],
        [1112, 856],
      ],
      { width: 3 },
    );
  },

  dial(kit) {
    kit.ring(512, 512, 452, { width: 2.5, strength: 0.9 });
    kit.ticks(512, 512, 426, 180, 14, { width: 2, strength: 0.6 });
    kit.ticks(512, 512, 412, 12, 34, { width: 4 });
    kit.ring(512, 512, 388, { from: 0.03, to: 0.2, width: 18 });
    kit.ring(512, 512, 388, { from: 0.53, to: 0.6, width: 18 });
    kit.ring(512, 512, 388, {
      from: 0.22,
      to: 0.51,
      width: 2.5,
      strength: 0.7,
    });
    kit.ring(512, 512, 330, { from: 0.4, to: 0.92, width: 2.5, strength: 0.7 });
    kit.ring(512, 512, 318, { from: 0.66, to: 0.72, width: 10 });
    kit.ring(512, 512, 452, {
      from: 0.745,
      to: 0.775,
      width: 12,
      layer: "signal",
    });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4 + 0.125) * Math.PI * 2;
      const [cos, sin] = [Math.cos(a), Math.sin(a)];
      kit.line(
        [
          [512 + cos * 250, 512 + sin * 250],
          [512 + cos * 300, 512 + sin * 300],
        ],
        { width: 3 },
      );
      kit.text(
        pad((i * 90 + 135) % 360).padStart(3, "0"),
        512 + cos * 352,
        520 + sin * 352,
        { size: 22, align: "center", strength: 0.8 },
      );
    }
  },

  serial(kit, { serial, year }) {
    kit.glass(
      [
        [30, 30],
        [226, 30],
        [226, 994],
        [30, 994],
      ],
      0.5,
    );
    kit.barcode(`${serial}-${year}`, 48, 48, 74, 620);
    kit.rect(194, 48, 18, 400);
    kit.fill([
      [194, 448],
      [212, 448],
      [212, 520],
      [176, 520],
      [176, 480],
    ]);
    kit.c.save();
    kit.c.translate(164, 660);
    kit.c.rotate(-Math.PI / 2);
    kit.text(`${serial}-${year}`, 0, 0, {
      font: "display",
      size: 38,
      track: 0.1,
    });
    kit.c.restore();
    kit.chip(String(year), 48, 744, 40);
    kit.line(
      [
        [48, 790],
        [212, 790],
        [212, 960],
        [48, 960],
      ],
      { width: 3, close: true },
    );
    kit.corners(62, 804, 136, 142, 12);
    kit.rect(112, 856, 36, 36, "signal");
  },

  plates(kit) {
    kit.line(
      [
        [40, 212],
        [130, 212],
      ],
      { width: 5 },
    );
    kit.slashes(110, 96, 116, 3, 30, 26);
    kit.fill([
      [396, 96],
      [936, 96],
      [820, 212],
      [280, 212],
    ]);
    kit.line(
      [
        [930, 98],
        [990, 98],
      ],
      { width: 5 },
    );
    kit.bar(90, 268, 420, 34, 0, 34);
    kit.line(
      [
        [90, 340],
        [720, 340],
        [800, 420],
        [980, 420],
      ],
      { width: 5 },
    );
    kit.fill([
      [560, 420],
      [980, 420],
      [980, 444],
      [584, 444],
    ]);
    kit.line(
      [
        [90, 340],
        [90, 580],
        [420, 580],
      ],
      { width: 5 },
    );
    kit.rect(90, 420, 22, 160);
    kit.slashes(470, 500, 80, 4, 20, 18);
  },

  pool(kit, { layers }) {
    // Nexus, taken apart: a request comes in at the left, one worker of the
    // pool takes it, and it leaves through one of the services.
    kit.panel(44, 44, 1064, 680, {
      split: 0.5,
      step: 60,
      weight: 20,
      glass: 0.94,
    });
    kit.text("NEXUS", 92, 146, { font: "display", size: 52 });
    kit.text("REQUEST PATH", 1046, 92, {
      size: 24,
      align: "right",
      strength: 0.7,
      track: 0.12,
    });
    const box = (x: number, y: number, w: number, h: number): Point[] => [
      [x, y],
      [x + w - 20, y],
      [x + w, y + 20],
      [x + w, y + h],
      [x, y + h],
    ];
    const way = (i: number) => 218 + i * 162;
    layers.way.forEach((name, i) => {
      const y = way(i);
      const lit = i === layers.way.length - 1;
      if (i)
        kit.line(
          [
            [112, y - 58],
            [112, y],
          ],
          { width: 4 },
        );
      if (lit) kit.fill(box(92, y, 400, 104));
      else kit.line(box(92, y, 400, 104), { width: 3, close: true });
      const layer = lit ? "black" : "data";
      kit.text(pad(i + 1), 118, y + 38, { size: 22, layer, strength: 0.75 });
      kit.text(name.toUpperCase(), 118, y + 80, {
        font: "display",
        size: 31,
        layer,
      });
    });
    const from = way(layers.way.length - 1) + 52;
    const step = (650 - 196) / Math.max(1, layers.serves.length - 1);
    layers.serves.forEach((name, i) => {
      const y = 196 + i * step;
      const bend = 596 + Math.abs(y - from) * 0.12;
      kit.line(
        [
          [492, from],
          [560, from],
          [bend + 24, y],
          [700, y],
        ],
        { width: 3, strength: i === 1 ? 1 : 0.6 },
      );
      kit.line(box(700, y - 38, 346, 76), { width: 3, close: true });
      kit.text(name.toUpperCase(), 730, y + 11, { size: 30, track: 0.08 });
      kit.rect(692, y - 8, 16, 16, "signal");
    });
    kit.rect(484, from - 9, 18, 18, "signal");
  },

  map(kit, { files }) {
    // The space itself, from above: where every page's station stands, in
    // the same coordinates the camera flies by (world.ts).
    const at = (x: number, z: number): Point => [
      430 + x * 12.4,
      812 + z * 14.6,
    ];
    kit.glass(
      [
        [40, 40],
        [1078, 40],
        [1112, 74],
        [1112, 856],
        [74, 856],
        [40, 822],
      ],
      0.94,
    );
    for (let x = 90; x < 1100; x += 92)
      for (let y = 150; y < 850; y += 92) {
        kit.rect(x - 7, y, 15, 1.5, "ink", 0.34);
        kit.rect(x, y - 7, 1.5, 15, "ink", 0.34);
      }
    kit.line(
      [
        [40, 40],
        [1078, 40],
        [1112, 74],
        [1112, 856],
        [74, 856],
        [40, 822],
      ],
      { width: 3, close: true },
    );
    kit.fill([
      [40, 40],
      [352, 40],
      [298, 94],
      [40, 94],
    ]);
    kit.text("SPACE MAP", 62, 78, {
      font: "display",
      size: 30,
      layer: "black",
    });
    kit.slashes(312, 40, 54, 2, 13, 13);
    kit.text("X // Z", 1040, 90, { size: 22, align: "right", strength: 0.7 });

    const fileId = (slug: string) =>
      files.find((file) => file.slug === slug)?.id ?? "";
    const places: readonly (readonly [StationId, string, -1 | 1])[] = [
      ["home", "DOSSIER", 1],
      ["work", "ARCHIVE", 1],
      ["about", "OPERATOR", 1],
      ["contact", "COMMS", -1],
      ["project-talos", fileId("project-talos"), 1],
      ["nexus", fileId("nexus"), 1],
      ["the-dossier", fileId("the-dossier"), -1],
    ];
    const spot = (id: StationId) => at(stations[id].at[0], stations[id].at[2]);
    // The flights the site's own links make.
    for (const [from, to] of [
      ["home", "work"],
      ["home", "about"],
      ["home", "contact"],
      ["work", "project-talos"],
      ["work", "nexus"],
      ["work", "the-dossier"],
      ["about", "contact"],
    ] as const) {
      const [ax, ay] = spot(from);
      const [bx, by] = spot(to);
      kit.c.beginPath();
      kit.c.moveTo(ax, ay);
      kit.c.bezierCurveTo(ax, ay - 110, bx, by + 110, bx, by);
      kit.c.lineWidth = 2.5;
      kit.c.strokeStyle = from === "home" ? "rgb(225,0,0)" : "rgb(135,0,0)";
      kit.c.stroke();
    }
    for (const [id, name, side] of places) {
      const [x, y] = spot(id);
      const { at: place, yaw } = stations[id];
      const here = id === "home";
      kit.rect(x - 11, y - 11, 22, 22, here ? "signal" : "ink");
      kit.ring(x, y, 27, { width: 2.5 });
      // Which way it faces: the camera comes in from there.
      kit.line(
        [
          [x + Math.sin(yaw) * 27, y + Math.cos(yaw) * 27],
          [x + Math.sin(yaw) * 48, y + Math.cos(yaw) * 48],
        ],
        { width: 4 },
      );
      const style = { align: side === 1 ? "left" : "right" } as const;
      kit.text(name, x + side * 46, y - 2, {
        ...style,
        font: "display",
        size: 28,
      });
      kit.text(`${place[0]} // ${place[2]}`, x + side * 46, y + 28, {
        ...style,
        size: 21,
        strength: 0.68,
      });
    }
  },

  channels(kit, { channels }) {
    kit.window(44, 44, 936, 360, "COMMS", `${pad(channels.length)} CHANNELS`);
    channels.forEach(({ label, value }, i) => {
      const y = 172 + i * 88;
      kit.text(label.toUpperCase(), 92, y, {
        size: 25,
        strength: 0.66,
        track: 0.1,
      });
      const style = { font: "body", size: 32 } as const;
      kit.text(kit.fit(value, 660, style), 290, y, style);
      kit.rect(60, y - 21, 9, 26, i ? "ink" : "signal");
    });
  },

  shards(kit) {
    for (const shard of PACKED)
      kit.fill(shard.points.map((point) => onSheet(shard, point)));
  },

  mark(kit) {
    TALOS_SHARDS.forEach((shard, i) =>
      kit.fill(
        shard.map(([x, y]) => [512 + x * 420, 388 - y * 420] as const),
        i === 9 ? "signal" : "ink",
      ),
    );
    kit.text("PROJECT TALOS", 512, 782, {
      font: "display",
      size: 34,
      align: "center",
      track: 0.24,
    });
  },

  clock(kit, { base, zone, offset }) {
    // A day on the owner's clock: the heavy arc is their offset from UTC.
    kit.glass(
      Array.from({ length: 48 }, (_, i): Point => {
        const a = (i / 48) * Math.PI * 2;
        return [512 + Math.cos(a) * 440, 512 + Math.sin(a) * 440];
      }),
      0.6,
    );
    kit.ring(512, 512, 440, { width: 3 });
    kit.ticks(512, 512, 404, 96, 14, { width: 2.5, strength: 0.7 });
    kit.ticks(512, 512, 388, 24, 34, { width: 5 });
    kit.ring(512, 512, 462, { from: 0, to: offset / 24, width: 20 });
    for (let hour = 0; hour < 24; hour += 3) {
      const a = (hour / 24 - 0.25) * Math.PI * 2;
      kit.text(pad(hour), 512 + Math.cos(a) * 346, 524 + Math.sin(a) * 346, {
        size: 34,
        align: "center",
      });
    }
    kit.text(zone, 512, 520, { font: "display", size: 128, align: "center" });
    kit.text(`UTC+${offset}`, 512, 584, {
      size: 40,
      align: "center",
      strength: 0.85,
      track: 0.16,
    });
    kit.text(base.toUpperCase(), 512, 640, {
      size: 28,
      align: "center",
      strength: 0.65,
      track: 0.2,
    });
    const a = (offset / 24 - 0.25) * Math.PI * 2;
    kit.rect(
      512 + Math.cos(a) * 462 - 14,
      512 + Math.sin(a) * 462 - 14,
      28,
      28,
      "signal",
    );
  },
};

/** Draws one screen and returns it ready to be sent to the space. */
export function drawSheet(
  id: SheetId,
  content: SpaceContent,
  fonts: Fonts,
  quality: number,
): Promise<ImageBitmap> {
  const [w, h] = SHEET_SIZE[id];
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * quality);
  canvas.height = Math.round(h * quality);
  const c = canvas.getContext("2d");
  if (!c) throw new Error("No 2D canvas");
  c.scale(quality, quality);
  draw[id](new Kit(c, fonts), content);
  return createImageBitmap(canvas);
}
