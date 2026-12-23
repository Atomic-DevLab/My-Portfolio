// Accessibility, layout, motion and restraint checks against a running
// site. Usage: `npm run build && npm run start`, then in a second terminal
// `npm run verify`. Set VERIFY_URL to check another address.
//
//   npm run verify                   everything
//   npm run verify -- cuts intro     only the parts whose names start so
//
// Each part has a browser of its own. The parts that only look at pages run
// three at a time; those that time animations run alone, after them.
import { launch } from "./cdp.mjs";
import { contrast } from "./parts/contrast.mjs";
import { cuts } from "./parts/cuts.mjs";
import { form } from "./parts/form.mjs";
import { intro } from "./parts/intro.mjs";
import { hover } from "./parts/hover.mjs";
import { focus, keyboard } from "./parts/keyboard.mjs";
import { links } from "./parts/links.mjs";
import { motion } from "./parts/motion.mjs";
import { pace } from "./parts/pace.mjs";
import { pages } from "./parts/pages.mjs";
import { space, stills } from "./parts/space.mjs";

const TOGETHER = [
  ["contrast 360 files", (part) => contrast(part, 360, "files")],
  ["contrast 360 main", (part) => contrast(part, 360, "main")],
  ["contrast 1536 files", (part) => contrast(part, 1536, "files")],
  ["contrast 1536 main", (part) => contrast(part, 1536, "main")],
  ["pages 1536", (part) => pages(part, 1536)],
  ["pages 360", (part) => pages(part, 360)],
  ["pages 1024", (part) => pages(part, 1024)],
  ["pages 768", (part) => pages(part, 768)],
  ["pages 320", (part) => pages(part, 320)],
  ["focus", focus],
  ["keyboard", keyboard],
  ["motion", motion],
  ["form", form],
  ["hover", hover],
  ["links", links],
  ["space", space],
  ["stills", stills],
];
const ALONE = [
  ["cuts", cuts],
  ["intro", intro],
  ["pace", pace],
];
const AT_ONCE = 3;

const asked = process.argv.slice(2);
const wanted = ([name]) =>
  asked.length === 0 || asked.some((start) => name.startsWith(start));

let passed = 0;
const failed = [];

/** Runs one part, and prints its lines together once it is done. */
async function run([name, part]) {
  const lines = [];
  const open = [];
  const from = Date.now();
  const check = (label, ok, detail = "") => {
    if (ok) passed += 1;
    else failed.push(`${name}: ${label}`);
    lines.push(
      `${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`,
    );
  };
  try {
    await part({
      check,
      info: (text) => lines.push(`INFO  ${text}`),
      // On the graphics card, as a visitor's browser runs: drawing the
      // space in software would slow everything else down.
      open: async (options) => {
        const page = await launch({ gpu: true, ...options });
        open.push(page);
        return page;
      },
    });
  } catch (error) {
    check(`${name} runs to its end`, false, error.message.split("\n")[0]);
  }
  await Promise.all(open.map((page) => page.close()));
  const seconds = ((Date.now() - from) / 1000).toFixed(0);
  console.log(`\n== ${name} (${seconds} s)\n${lines.join("\n")}`);
}

const queue = TOGETHER.filter(wanted);
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    while (queue.length) await run(queue.shift());
  }),
);
for (const part of ALONE.filter(wanted)) await run(part);

console.log(
  failed.length === 0
    ? `\nALL ${passed} CHECKS PASSED`
    : `\n${failed.length} OF ${passed + failed.length} CHECKS FAILED\n${failed.join("\n")}`,
);
process.exit(failed.length === 0 ? 0 : 1);
