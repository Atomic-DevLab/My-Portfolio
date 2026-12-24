// Every page at one window size: nothing scrolls sideways, titles stay
// inside their margins, the page's structure, and what the design never
// shows.
import { BASE, errors, FORM, LAYOUTS, ROUTES, resize } from "../common.mjs";

// D26: readouts show real data. Fake alarms and fake progress stay out.
const FAKE =
  /\b(threat|trojan|breach|hack(?:ed|ing)?|virus|malware|downloading)\b/i;

const LAYOUT = `(async () => {
  // A word that is broken across lines has more than one line box.
  const split = [];
  for (const heading of document.querySelectorAll("h1, h2, h3")) {
    if (!heading.checkVisibility()) continue;
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (const match of node.data.matchAll(/\\S+/g)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
        if (lines.size > 1) split.push(match[0]);
      }
    }
  }
  // A giant title fills the room it has, and never leaves it: the box
  // its size is measured against. Turned blocks are laid flat for this,
  // and so are drawn lines: the page may still be assembling, and its guide
  // frames close in from outside the screen (boot.css, ghost-birth). The
  // still of the space is meant to reach past the sides, and is left out.
  const flat = document.createElement("style");
  flat.textContent = "*, *::before, *::after { transform: none !important; translate: none !important; scale: none !important } .space-poster { display: none !important }";
  document.head.append(flat);
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  // The body cuts off what reaches past its sides (boot.css), but still
  // counts it in its own scrollWidth.
  const overflow = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth;
  // It is the letters' ink that stands on the margins, not the space each
  // of them carries at its sides, so a second hand draws the line and says
  // where its ink begins and ends.
  const pen = document.createElement("canvas").getContext("2d");
  const ink = (el, text) => {
    const s = getComputedStyle(el);
    pen.font = s.fontWeight + " " + s.fontSize + " " + s.fontFamily;
    pen.letterSpacing = s.letterSpacing;
    const drawn = pen.measureText(text);
    return { from: -drawn.actualBoundingBoxLeft, to: drawn.actualBoundingBoxRight };
  };
  const out = [];
  for (const line of document.querySelectorAll(".fitted-line")) {
    if (!line.checkVisibility()) continue;
    const title = line.parentElement;
    let room = title;
    if (title.matches(".poster")) while (room && getComputedStyle(room).containerType === "normal") room = room.parentElement;
    const box = room.getBoundingClientRect();
    const text = line.textContent.trim().toUpperCase();
    const range = document.createRange();
    range.selectNodeContents(line);
    const { from, to } = ink(line, text);
    const start = range.getBoundingClientRect().left;
    const left = start + from - Math.max(box.left, 0);
    const right = start + to - Math.min(box.right, innerWidth);
    if (left < -1.5 || right > 1.5) out.push(text + " " + left.toFixed(1) + " to " + right.toFixed(1) + "px");
    // And it starts on its margin: its first line does, and so does every
    // line that stands under another one.
    const first = !line.previousElementSibling || getComputedStyle(line).display === "block";
    const off = start + from - title.getBoundingClientRect().left;
    if (first && Math.abs(off) > 1.5) out.push(text + " starts " + off.toFixed(1) + "px off its margin");
  }
  // The typeface has every character that is set in it. One it lacks comes
  // from another font, which no width gives away: so each is measured in it
  // with two very different fonts behind it, and must not change.
  const lacks = new Set();
  const known = new Map();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.data.trim() || !node.parentElement.checkVisibility()) continue;
    const s = getComputedStyle(node.parentElement);
    const family = s.fontFamily.split(",").filter((name) => !/fallback|system-ui|ui-|sans-serif|monospace|Cascadia|Menlo/i.test(name)).join(",");
    if (!family) continue;
    const shown = s.textTransform === "uppercase" ? node.data.toUpperCase() : node.data;
    for (const letter of new Set(shown.replace(/\\s/g, ""))) {
      const key = family + letter;
      if (!known.has(key)) {
        const [a, b] = ["serif", "monospace"].map((behind) => {
          pen.font = "100px " + family + "," + behind;
          pen.letterSpacing = "0px";
          return pen.measureText(letter).width;
        });
        known.set(key, a === b);
      }
      if (!known.get(key)) lacks.add(letter);
    }
  }
  flat.remove();
  // Whatever reaches past them: the page cannot be pushed sideways.
  scrollTo(innerWidth, scrollY);
  const pushed = scrollX;
  scrollTo(0, scrollY);
  return { overflow, pushed, split, out, lacks: [...lacks] };
})()`;

const STRUCTURE = `(() => {
  const visible = (el) => el.checkVisibility();
  const marks = [...document.querySelectorAll("header, main, footer, nav")]
    .filter(visible)
    .map((el) => el.tagName.toLowerCase() + (el.getAttribute("aria-label") ? "[" + el.getAttribute("aria-label") + "]" : ""))
    .join(" ");
  const h1s = [...document.querySelectorAll("h1")].filter(visible);
  const text = document.body.innerText;
  // Headings go down one level at a time.
  const levels = [...document.querySelectorAll("main :is(h1, h2, h3, h4)")].filter(visible).map((h) => +h.tagName[1]);
  const skips = levels.filter((level, i) => i > 0 && level > levels[i - 1] + 1).length;
  const textures = [...document.querySelectorAll("*")].filter((el) => {
    const s = getComputedStyle(el);
    return s.position === "fixed" && s.backgroundImage !== "none";
  }).length;
  // Decorative SVG is hidden from screen readers: every svg is
  // aria-hidden itself or inside something that is.
  const loudSvg = [...document.querySelectorAll("svg")].filter(
    (el) => !el.closest('[aria-hidden="true"]') && el.getAttribute("role") !== "img",
  ).length;
  return {
    marks,
    h1: h1s.length,
    skips,
    fake: (text.match(${FAKE}) || [""])[0],
    placeholder: /PLACEHOLDER/.test(text),
    opening: Boolean(document.querySelector("main .hero h1, main .page-head h1, main .stage h1")),
    textures,
    loudSvg,
    mainWidth: Math.round(document.querySelector("main").getBoundingClientRect().width),
  };
})()`;

// The owner's rule (2026-12-06): at most one red button on any one screen.
// Two conflict when the gap between them is smaller than the viewport below
// the sticky header, so some scroll position shows both. A red button in a
// sticky or fixed bar is on every screen.
const REDS = `(() => {
  const header = document.querySelector(".site-header").getBoundingClientRect().height;
  const room = innerHeight - header;
  const pinned = (el) => {
    for (let node = el; node; node = node.parentElement) {
      const p = getComputedStyle(node).position;
      if (p === "sticky" || p === "fixed") return true;
    }
    return false;
  };
  const buttons = [...document.querySelectorAll("a, button")]
    .filter((el) => el.querySelector(".bg-accent-deep") && el.checkVisibility())
    .map((el) => {
      const r = el.getBoundingClientRect();
      return { label: el.textContent.trim(), top: r.top + scrollY, bottom: r.bottom + scrollY, pinned: pinned(el) };
    });
  const clashes = [];
  buttons.forEach((a, i) => buttons.slice(i + 1).forEach((b) => {
    const gap = Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom);
    if (a.pinned || b.pinned || gap < room) clashes.push(a.label + " + " + b.label);
  }));
  return clashes;
})()`;

// The owner's rule (2026-12-23): letters never get bolder, wider or further
// apart when something is pointed at, focused, chosen or current. This reads
// the style sheets themselves: no rule for such a state may touch them.
// (hover.mjs looks at what really happens under a pointer, colours too.)
const BOLDER = `(() => {
  const state = /:(hover|focus|active|checked)|\\[(data-(on|current|active|open)|aria-(current|selected|pressed|expanded))/;
  const shape = ["font-weight", "font-stretch", "font-variation-settings", "font-size", "letter-spacing", "-webkit-text-stroke-width"];
  const found = new Set();
  const read = (rules, within) => {
    for (const rule of rules) {
      const on = within || state.test(rule.selectorText ?? "");
      if (on && rule.style)
        for (const name of shape)
          if (rule.style.getPropertyValue(name)) found.add((rule.selectorText ?? within) + " " + name);
      if (rule.cssRules?.length) read(rule.cssRules, on && (rule.selectorText ?? within));
    }
  };
  for (const sheet of document.styleSheets) read(sheet.cssRules, "");
  return [...found];
})()`;

/** The sizes where the page's structure is read too, not just its layout. */
const FULL = [360, 1536];

export async function pages({ check, open }, width) {
  const page = await open();
  const taken = errors(page);
  const wide = width >= 1024;
  const mainWidths = new Set();
  await resize(page, LAYOUTS[width]);
  for (const route of ROUTES) {
    const at = `${width}px ${route}`;
    await page.goto(BASE + route, 450);
    const info = await page.eval(STRUCTURE);
    await page.eval(FORM);
    const layout = await page.eval(LAYOUT);
    check(
      `no sideways scroll ${at}`,
      layout.overflow <= 0 && layout.pushed === 0,
      `${layout.overflow}px, pushed ${layout.pushed}px`,
    );
    check(
      `no word split across lines ${at}`,
      layout.split.length === 0,
      layout.split.join(", "),
    );
    check(
      `giant titles stay inside their margins ${at}`,
      layout.out.length === 0,
      layout.out.join(", "),
    );
    check(
      `every character is in the typeface ${at}`,
      layout.lacks.length === 0,
      layout.lacks.join(" "),
    );
    const problems = taken();
    check(`no errors ${at}`, problems.length === 0, problems.join(" | "));
    if (!FULL.includes(width)) continue;

    const menuNav = route === "/lab" ? " nav[Menu]" : "";
    const expected = wide
      ? `header nav[Main] main${menuNav} footer`
      : `header main${menuNav} footer`;
    check(`landmarks ${at}`, info.marks === expected, info.marks);
    check(`one h1 ${at}`, info.h1 === 1, `${info.h1}`);
    check(`no heading level skipped ${at}`, info.skips === 0, `${info.skips}`);
    check(`no fake alarms ${at}`, info.fake === "", info.fake);
    check(`no placeholder text ${at}`, !info.placeholder);
    check(`no fixed textures ${at}`, info.textures === 0, `${info.textures}`);
    check(`decorative svg hidden ${at}`, info.loudSvg === 0, `${info.loudSvg}`);
    check(`opens like the other pages ${at}`, info.opening);
    const bolder = await page.eval(BOLDER);
    check(
      `no style makes letters bolder in any state ${at}`,
      bolder.length === 0,
      bolder.join(", "),
    );
    // /lab is the component sheet, which shows variants side by side.
    if (route !== "/lab") {
      const reds = await page.eval(REDS);
      check(
        `one red button per screen ${at}`,
        reds.length === 0,
        reds.join(", "),
      );
    }
    mainWidths.add(info.mainWidth);
  }
  if (width === 1536)
    check(
      `every page shares one container width at ${width} px`,
      mainWidths.size === 1,
      [...mainWidths].join(", "),
    );
}
