// Cuts the space's pictures (src/components/space) out of the owner's own
// Project Talos artwork: the four side portraits, and small copies of the
// two pieces that hang in the space as screens. Run it again if the artwork
// changes:
//
//   node scripts/space/build-assets.mjs
//
// MoodBoard/ is git-ignored, so the results are committed.
import sharp from "sharp";

const ART = "MoodBoard/1-05.png";
const OUT = "src/components/space/assets";
const flat = () => sharp(ART).flatten({ background: "#000" });

// --- The side portraits ----------------------------------------------------
// Four small frames of the same subject, as one 2 x 2 sheet.
const VIEWS = [
  { left: 68, top: 366, width: 192, height: 152 },
  { left: 2118, top: 505, width: 158, height: 144 },
  { left: 463, top: 1040, width: 182, height: 148 },
  { left: 1796, top: 1266, width: 158, height: 140 },
];
const CELL = { width: 256, height: 208 };

async function views() {
  const cells = await Promise.all(
    VIEWS.map((view) =>
      flat()
        .extract(view)
        .resize({ ...CELL, fit: "cover", kernel: "lanczos3" })
        .sharpen({ sigma: 0.8 })
        .toBuffer(),
    ),
  );
  return sharp({
    create: {
      width: CELL.width * 2,
      height: CELL.height * 2,
      channels: 3,
      background: "#000",
    },
  })
    .composite(
      cells.map((input, i) => ({
        input,
        left: (i % 2) * CELL.width,
        top: Math.floor(i / 2) * CELL.height,
      })),
    )
    .avif({ quality: 52, effort: 7 })
    .toFile(`${OUT}/views.avif`);
}

const small = (from, name, width, quality) =>
  sharp(from)
    .resize({ width })
    .avif({ quality, effort: 7 })
    .toFile(`${OUT}/${name}.avif`);

const files = await Promise.all([
  views(),
  small("src/content/projects/talos/subject-25.jpg", "dossier", 960, 48),
  small("src/content/projects/talos/akira.jpg", "akira", 900, 50),
]);
["views", "dossier", "akira"].forEach((name, i) =>
  console.log(
    name.padEnd(8),
    `${files[i].width}x${files[i].height}`,
    `${(files[i].size / 1024).toFixed(0)} KB`,
  ),
);
