// Every page at one window size: nothing scrolls sideways, titles stay
// inside their margins, the page's structure, and what the design never
// shows.
import { BASE, errors, FORM, LAYOUTS, ROUTES, resize } from "../common.mjs";

// D26: readouts show real data. Fake alarms and fake progress stay out.
const FAKE =
  /\b(threat|trojan|breach|hack(?:ed|ing)?|virus|malware|downloading)\b/i;

const LAYOUT = `(() => {
  const overflow = document.documentElement.scrollWidth - innerWidth;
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
  // D38: a giant title fills the room it has, and never leaves it: the box
  // its size is measured against. Turned blocks are laid flat for this.
  const flat = document.createElement("style");
  flat.textContent = "* { transform: none !important; translate: none !important; scale: none !important }";
  document.head.append(flat);
  const out = [];
  for (const line of document.querySelectorAll(".poster-line, .morph-line")) {
    if (!line.checkVisibility()) continue;
    let room = line.parentElement;
    if (line.matches(".poster-line")) while (room && getComputedStyle(room).containerType === "normal") room = room.parentElement;
    const range = document.createRange();
    range.selectNodeContents(line.firstElementChild.firstChild);
    const { left, right } = range.getBoundingClientRect();
    // A title that gains weight is widest in its heavy cut.
    const heavy = line.matches(".morph-line") ? left + parseFloat(getComputedStyle(line, "::after").width) : right;
    const text = { left, right: heavy };
    const box = room.getBoundingClientRect();
    // The space a letter carries at its sides.
    const slack = parseFloat(getComputedStyle(line).fontSize) * 0.05 + 1;
    if (text.left < Math.max(box.left, 0) - slack || text.right > Math.min(box.right, innerWidth) + slack)
      out.push(line.textContent.trim() + " " + Math.round(text.left - box.left) + " to " + Math.round(text.right - box.right) + "px");
  }
  flat.remove();
  return { overflow, split, out };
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
    opening: Boolean(document.querySelector("main .hero, main .page-head")),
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

/** The sizes where the page's structure is read too, not just its layout. */
const FULL = [360, 1536];

export async function pages({ check, open }, width) {
  const page = await open();
  const taken = errors(page);
  const wide = width >= 768;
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
      layout.overflow <= 0,
      `${layout.overflow}px`,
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
