// The owner's rule (2026-12-23): what is pointed at answers with its lines,
// never with its letters. This puts a real pointer on every link and button
// and compares its letters before and after: they may not get heavier, wider
// or further apart, nor brighter, which looks heavier on black. Darker is
// fine: a button may turn over as a whole, dark letters on a bright plate.
import { BASE, LAYOUTS, resize } from "../common.mjs";

/** Pages that together have every kind of link and button. */
const PLACES = ["/", "/work", "/work/nexus", "/contact"];

const SET_UP = `(() => {
  // The state a thing ends in, not the way there.
  const still = document.createElement("style");
  still.textContent = "*, *::before, *::after { transition: none !important }";
  document.head.append(still);
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const light = (color) => {
    pen.clearRect(0, 0, 1, 1);
    pen.fillStyle = color;
    pen.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data;
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) * a / 65025;
  };
  window.lettersOf = (el) => {
    const found = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.data.trim()) continue;
      const s = getComputedStyle(node.parentElement);
      found.push({
        text: node.data.trim(),
        shape: [s.fontWeight, s.fontStretch, s.fontSize, s.letterSpacing, s.webkitTextStrokeWidth, s.textShadow].join(" "),
        light: light(s.color),
      });
    }
    return found;
  };
  window.targets = [...document.querySelectorAll("a[href], button:not(:disabled)")].filter(
    // The skip link waits outside the window until it has the focus.
    (el) => el.checkVisibility() && !el.matches(".skip-link, [href='#main'], [href='#content']"),
  );
  return targets.length;
})()`;

export async function hover({ check, open }) {
  const page = await open();
  await resize(page, LAYOUTS[1536]);
  for (const place of PLACES) {
    await page.goto(BASE + place, 1500);
    const count = await page.eval(SET_UP);
    const changed = [];
    const missed = [];
    for (let i = 0; i < count; i++) {
      // Off everything first, so that nothing is pointed at.
      await point(page, 2, LAYOUTS[1536].height - 2);
      const { x, y, before } = await page.eval(`(async () => {
        const el = targets[${i}];
        el.scrollIntoView({ block: "center", behavior: "instant" });
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        const r = el.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2, before: lettersOf(el) };
      })()`);
      await point(page, x, y);
      const { on, name, after } = await page.eval(`(async () => {
        const el = targets[${i}];
        const frame = () => new Promise(requestAnimationFrame);
        for (let n = 0; n < 60 && !el.matches(":hover"); n++) await frame();
        await frame();
        await frame();
        return { on: el.matches(":hover"), name: el.textContent.trim().slice(0, 24), after: lettersOf(el) };
      })()`);
      if (!on) missed.push(name);
      after.forEach(({ text, shape, light }, k) => {
        const old = before[k];
        if (old && (shape !== old.shape || light > old.light + 0.01))
          changed.push(text.slice(0, 24));
      });
    }
    check(
      `every link and button can be pointed at on ${place}`,
      count > 5 && missed.length === 0,
      missed.length ? missed.join(", ") : `${count}`,
    );
    check(
      `no letters change under the pointer on ${place}`,
      changed.length === 0,
      changed.join(", "),
    );
  }
}

const point = (page, x, y) =>
  page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
