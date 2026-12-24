// Makes the space's pictures (src/components/space): small copies of the two
// pieces of the owner's Project Talos artwork that hang in it as screens.
// Run it again if the artwork changes:
//
//   node scripts/space/build-assets.mjs
import sharp from "sharp";

const OUT = "src/components/space/assets";

const small = (from, name, width, quality) =>
  sharp(from)
    .resize({ width })
    .avif({ quality, effort: 7 })
    .toFile(`${OUT}/${name}.avif`);

const files = await Promise.all([
  small("src/content/projects/talos/subject-25.jpg", "dossier", 960, 48),
  small("src/content/projects/talos/akira.jpg", "akira", 900, 50),
]);
["dossier", "akira"].forEach((name, i) =>
  console.log(
    name.padEnd(8),
    `${files[i].width}x${files[i].height}`,
    `${(files[i].size / 1024).toFixed(0)} KB`,
  ),
);
