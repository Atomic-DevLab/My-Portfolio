/*
  Packs H.264 frames into an MP4 file (ISO/IEC 14496-12 and -15): a file of
  boxes, each with its length and a four-letter name. The index comes first,
  so a player or an upload can start before the whole file is there.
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

/**
 * `frames`: in the order they are decoded in, each with its place in the
 * film (`at`), its `size` in bytes, and whether it stands on its own
 * (`key`). `body`: all of them, one after the other. `setup`: the decoder's
 * own settings (the avcC record).
 */
export function mp4({ width, height, setup, frames, body, fps }) {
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

  const table = (offset) =>
    box(
      "stbl",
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
      full("stsc", 0, 0, u32(1), u32(1), u32(frames.length), u32(1)),
      full(
        "stsz",
        0,
        0,
        u32(0),
        u32(frames.length),
        list(frames.map(({ size }) => size)),
      ),
      full("stco", 0, 0, u32(1), u32(offset)),
    );

  const movie = (offset) =>
    box(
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
        u32(2),
      ),
      box(
        "trak",
        full(
          "tkhd",
          0,
          3,
          zeros(8),
          u32(1),
          zeros(4),
          u32(length),
          zeros(8),
          zeros(8),
          MATRIX,
          u32(width * 0x10000),
          u32(height * 0x10000),
        ),
        // The film begins at its first picture, not at the shift.
        box(
          "edts",
          full(
            "elst",
            0,
            0,
            u32(1),
            u32(length),
            u32(shift * unit),
            u32(0x10000),
          ),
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
            Buffer.from("vide"),
            zeros(12),
            Buffer.from("Video\0"),
          ),
          box(
            "minf",
            full("vmhd", 0, 1, zeros(8)),
            box("dinf", full("dref", 0, 0, u32(1), full("url ", 0, 1))),
            table(offset),
          ),
        ),
      ),
    );

  const type = box(
    "ftyp",
    Buffer.from("isom"),
    u32(0x200),
    Buffer.from("isomiso2avc1mp41"),
  );
  // The index says where the frames begin, which is right after itself.
  const offset = type.length + movie(0).length + 8;
  return Buffer.concat([type, movie(offset), box("mdat", body)]);
}
