/*
  Packs H.264 frames, and AAC sound if there is any, into an MP4 file (ISO/IEC
  14496-12, -14 and -15): a file of boxes, each with its length and a
  four-letter name. The index comes first, so a player or an upload can start
  before the whole file is there.
*/
const u8 = (...values) => Buffer.from(values);
const u16 = (value) => {
  const out = Buffer.alloc(2);
  out.writeUInt16BE(value);
  return out;
};
const u32 = (value) => {
  const out = Buffer.alloc(4);
  out.writeUInt32BE(value >>> 0);
  return out;
};
const list = (values) => {
  const out = Buffer.alloc(values.length * 4);
  values.forEach((value, i) => out.writeInt32BE(value | 0, i * 4));
  return out;
};
const box = (name, ...parts) => {
  const body = Buffer.concat(parts);
  return Buffer.concat([u32(body.length + 8), Buffer.from(name), body]);
};
/** A box with a version and flags. */
const full = (name, version, flags, ...parts) =>
  box(name, u32((version << 24) | flags), ...parts);
const zeros = (count) => Buffer.alloc(count);
/** Not turned, not scaled. */
const MATRIX = list([0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000]);

/** The sizes of the frames, and where the chunks that hold them begin. */
const places = (frames, chunks) => [
  full(
    "stsc",
    0,
    0,
    ...(() => {
      const runs = [];
      chunks.forEach(({ count }, i) => {
        if (runs.at(-1)?.[1] !== count) runs.push([i + 1, count, 1]);
      });
      return [u32(runs.length), list(runs.flat())];
    })(),
  ),
  full(
    "stsz",
    0,
    0,
    u32(0),
    u32(frames.length),
    list(frames.map(({ size }) => size)),
  ),
  full(
    "stco",
    0,
    0,
    u32(chunks.length),
    list(chunks.map(({ offset }) => offset)),
  ),
];

/** One track: what it is, how long, where it begins, and its frames. */
const track = (
  id,
  { kind, name, scale, length, whole, begin, wide, tall, head, table },
) =>
  box(
    "trak",
    full(
      "tkhd",
      0,
      3,
      zeros(8),
      u32(id),
      zeros(4),
      u32(whole),
      zeros(8),
      zeros(4),
      u16(kind === "soun" ? 0x100 : 0),
      zeros(2),
      MATRIX,
      u32(wide * 0x10000),
      u32(tall * 0x10000),
    ),
    // Where in its own time the track begins when the film does.
    box(
      "edts",
      full("elst", 0, 0, u32(1), u32(whole), u32(begin), u32(0x10000)),
    ),
    box(
      "mdia",
      full(
        "mdhd",
        0,
        0,
        zeros(8),
        u32(scale),
        u32(length),
        u16(0x55c4),
        u16(0),
      ),
      full(
        "hdlr",
        0,
        0,
        zeros(4),
        Buffer.from(kind),
        zeros(12),
        Buffer.from(`${name}\0`),
      ),
      box(
        "minf",
        head,
        box("dinf", full("dref", 0, 0, u32(1), full("url ", 0, 1))),
        box("stbl", ...table),
      ),
    ),
  );

/** How long one frame of AAC is, in samples. */
const AAC = 1024;

/**
 * `frames`: in the order they are decoded in, each with its place in the
 * film (`at`), its `size` in bytes, and whether it stands on its own
 * (`key`). `body`: all of them, one after the other. `setup`: the decoder's
 * own settings (the avcC record). `sound` is the same for AAC in stereo, with
 * its `rate` and the samples to `skip` at its beginning.
 */
export function mp4({ width, height, setup, frames, body, fps, sound }) {
  // Time in thousandths of a frame, so every rate is exact.
  const unit = 1000;
  const scale = fps * unit;
  const length = frames.length * unit;

  // The encoder may send frames out of order. Every frame is decoded one
  // step after the other, and shown `shift` steps later than its place, so
  // none is ever due before it is there.
  const shift = Math.max(0, ...frames.map(({ at }, i) => i - at));
  const late = frames.map(({ at }, i) => (at - i + shift) * unit);
  const runs = [];
  for (const value of late) {
    if (runs.at(-1)?.[1] === value) runs.at(-1)[0] += 1;
    else runs.push([1, value]);
  }
  const keys = frames.flatMap(({ key }, i) => (key ? [i + 1] : []));

  // Pictures and sound take turns in the file, half a second of each, so a
  // player finds both without jumping about.
  const pieces = [];
  const share = (all, bytes, each) => {
    let from = 0;
    return Array.from({ length: Math.ceil(all.length / each) }, (_, i) => {
      const part = all.slice(i * each, (i + 1) * each);
      const long = part.reduce((sum, { size }) => sum + size, 0);
      const chunk = {
        count: part.length,
        turn: i,
        data: bytes.subarray(from, from + long),
      };
      from += long;
      pieces.push(chunk);
      return chunk;
    });
  };
  const seen = share(frames, body, sound ? Math.round(fps / 2) : frames.length);
  const heard = sound
    ? share(sound.frames, sound.body, Math.round(sound.rate / 2 / AAC))
    : [];
  pieces.sort((a, b) => a.turn - b.turn);

  const pictures = () =>
    track(1, {
      ...{ kind: "vide", name: "Video", scale, length, whole: length },
      ...{ begin: shift * unit, wide: width, tall: height },
      head: full("vmhd", 0, 1, zeros(8)),
      table: [
        full(
          "stsd",
          0,
          0,
          u32(1),
          box(
            "avc1",
            zeros(6),
            u16(1),
            zeros(16),
            u16(width),
            u16(height),
            u32(0x480000),
            u32(0x480000),
            zeros(4),
            u16(1),
            zeros(32),
            u16(24),
            u16(0xffff),
            box("avcC", Buffer.from(setup)),
            // BT.709 colours, limited range: what encode.mjs made.
            box("colr", Buffer.from("nclx"), u16(1), u16(1), u16(1), u8(0)),
            box("pasp", u32(1), u32(1)),
          ),
        ),
        full("stts", 0, 0, u32(1), u32(frames.length), u32(unit)),
        ...(shift
          ? [full("ctts", 0, 0, u32(runs.length), list(runs.flat()))]
          : []),
        full("stss", 0, 0, u32(keys.length), list(keys)),
        ...places(frames, seen),
      ],
    });

  /** The decoder's settings, wrapped the way MPEG-4 wants them. */
  const settings = () => {
    const part = (tag, ...values) => {
      const inside = Buffer.concat(values);
      return Buffer.concat([u8(tag, inside.length), inside]);
    };
    const most = Math.max(...sound.frames.map(({ size }) => size));
    const rate = Math.round(
      (sound.body.length * 8 * sound.rate) / (sound.frames.length * AAC),
    );
    return full(
      "esds",
      0,
      0,
      part(
        3,
        u16(2),
        u8(0),
        part(
          4,
          u8(0x40, 0x15, 0),
          u16(most),
          u32(Math.round((most * 8 * sound.rate) / AAC)),
          u32(rate),
          part(5, Buffer.from(sound.setup)),
        ),
        part(6, u8(2)),
      ),
    );
  };
  const song = () =>
    track(2, {
      ...{ kind: "soun", name: "Sound", scale: sound.rate },
      ...{ length: sound.frames.length * AAC, whole: length },
      ...{ begin: sound.skip, wide: 0, tall: 0 },
      head: full("smhd", 0, 0, zeros(4)),
      table: [
        full(
          "stsd",
          0,
          0,
          u32(1),
          box(
            "mp4a",
            zeros(6),
            u16(1),
            zeros(8),
            u16(2),
            u16(16),
            zeros(4),
            u32(sound.rate * 0x10000),
            settings(),
          ),
        ),
        full("stts", 0, 0, u32(1), u32(sound.frames.length), u32(AAC)),
        ...places(sound.frames, heard),
      ],
    });

  /** The index, when the first frame stands this far into the file. */
  const movie = (from) => {
    let offset = from;
    for (const piece of pieces) {
      piece.offset = offset;
      offset += piece.data.length;
    }
    return box(
      "moov",
      full(
        "mvhd",
        0,
        0,
        zeros(8),
        u32(scale),
        u32(length),
        u32(0x10000),
        u16(0x100),
        zeros(10),
        MATRIX,
        zeros(24),
        u32(sound ? 3 : 2),
      ),
      pictures(),
      ...(sound ? [song()] : []),
    );
  };

  const type = box(
    "ftyp",
    Buffer.from("isom"),
    u32(0x200),
    Buffer.from("isomiso2avc1mp41"),
  );
  // The index says where the frames begin, which is right after itself.
  const offset = type.length + movie(0).length + 8;
  return Buffer.concat([
    type,
    movie(offset),
    box("mdat", ...pieces.map(({ data }) => data)),
  ]);
}
