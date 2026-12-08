// Screenshots for visual review at real display scales, including the
// owner's 1536 x 864 at 125%. Crops are saved at device-pixel resolution,
// so zooming in shows exactly how lines land on the pixel grid.
// Usage: with the site running, `npm run shots`. Output: .verify/shots/
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { launch } from "./cdp.mjs";

const BASE = process.env.VERIFY_URL ?? "http://localhost:3000";
const OUT = join(process.cwd(), ".verify", "shots");
mkdirSync(OUT, { recursive: true });

const page = await launch();
const save = async (name, clip) =>
  writeFileSync(join(OUT, `${name}.png`), await page.screenshot(clip));

/** Scrolls an element near the top and returns its box in page coordinates. */
const boxOf = (selector) =>
  page.eval(`(async () => {
    const el = document.querySelector(${JSON.stringify(selector)});
    el.scrollIntoView({ block: "start" });
    window.scrollBy(0, -90);
    await new Promise((r) => setTimeout(r, 250));
    const r = el.getBoundingClientRect();
    return { x: r.x + scrollX, y: r.y + scrollY };
  })()`);

try {
  for (const scale of [1, 1.25, 1.5]) {
    await page.viewport(1536, 864, { scale });
    await page.goto(BASE + "/");
    await save(`home-1536@${scale}`);
    await save(`header@${scale}`, { x: 0, y: 0, width: 420, height: 80 });
    await save(`header-right@${scale}`, {
      x: 1536 - 420,
      y: 0,
      width: 420,
      height: 80,
    });

    await page.goto(BASE + "/about");
    const cta = await boxOf("[data-cta]");
    await save(`cta@${scale}`, {
      x: 0,
      y: cta.y - 40,
      width: 1536,
      height: 200,
    });

    await page.goto(BASE + "/lab");
    for (const [id, height] of [
      ["frames", 760],
      ["controls", 420],
      ["media", 640],
    ]) {
      const box = await boxOf(`#${id}-title`);
      await save(`lab-${id}@${scale}`, {
        x: box.x - 12,
        y: box.y - 12,
        width: 840,
        height,
      });
    }
  }

  await page.viewport(360, 780, { mobile: true, scale: 3 });
  await page.goto(BASE + "/");
  await save("home-360@3");
  await page.eval(
    `document.querySelector('[aria-controls="site-menu"]').click()`,
  );
  await page.wait(500);
  await save("menu-360@3");
  await page.goto(BASE + "/about");
  const cta = await boxOf("[data-cta]");
  await save("cta-360@3", { x: 0, y: cta.y - 40, width: 360, height: 200 });
} finally {
  await page.close();
}

console.log(`Screenshots saved in ${OUT}`);
