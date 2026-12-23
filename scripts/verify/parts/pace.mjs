// Frame rate on a phone with the CPU slowed 4x. Reported only: headless
// rendering differs from a real phone's. `npm run scenes -- frames` and
// `cutframes` judge smoothness on this machine.
import { BASE, LAYOUTS, resize } from "../common.mjs";

const RECORD = `(() => {
  window.__stamps = [];
  window.__running = true;
  const tick = (now) => { window.__stamps.push(now); if (window.__running) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
})()`;

// Gaps between consecutive frame timestamps. (Measuring from
// performance.now() is wrong: a frame's timestamp marks when it started,
// which can be earlier.)
const RESULT = `(() => {
  window.__running = false;
  const gaps = window.__stamps.slice(1).map((t, i) => t - window.__stamps[i]).sort((a, b) => a - b);
  if (gaps.length === 0) return "no frames";
  const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  return Math.round(1000 / mean) + " fps on average, 95th percentile frame " + Math.round(gaps[Math.floor(gaps.length * 0.95)]) + " ms";
})()`;

export async function pace({ info, open }) {
  const page = await open();
  await resize(page, LAYOUTS[360]);
  await page.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.goto(BASE + "/work", 2500);
  await page.eval(RECORD);
  await page.eval(`(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 260) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 160));
    }
  })()`);
  info(`scrolling /work, CPU 4x slower: ${await page.eval(RESULT)}`);
  await page.eval(`scrollTo(0, 0)`);
  await page.wait(400);
  await page.eval(RECORD);
  await page.click('main a[href="/work/nexus"]');
  await page.wait(1800);
  info(`the first 1.8 s of a cut, CPU 4x slower: ${await page.eval(RESULT)}`);
}
