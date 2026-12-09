// Accessibility, layout and restraint checks against a running site.
// Usage: `npm run build && npm run start`, then in a second terminal
// `npm run verify`. Set VERIFY_URL to check another address.
import {
  cut as cutChoreography,
  cutTotal,
  intro as introChoreography,
} from "../../src/lib/choreography.ts";
import { launch } from "./cdp.mjs";

const BASE = process.env.VERIFY_URL ?? "http://localhost:3000";
const ROUTES = [
  "/",
  "/work",
  "/work/nexus",
  "/work/the-dossier",
  "/work/project-talos",
  "/about",
  "/contact",
  "/lab",
  "/work/fake",
  "/nope",
];
// D26: readouts show real data. Fake alarms and fake progress stay out.
const FAKE =
  /\b(threat|trojan|breach|hack(?:ed|ing)?|virus|malware|downloading)\b/i;
// D26 type scale at the owner's 1536 px desktop, in px, with a little slack.
const MAX_DISPLAY = 64.5;
const MAX_TITLE = 44.5;
const MENU = "dialog#site-menu";
// Headless software rendering runs 150 to 300 ms behind the choreography's
// timings, hence this margin on every timed check.
const MARGIN = 900;
const MENU_BUTTON = '[aria-controls="site-menu"]';

let failures = 0;
const check = (label, ok, detail = "") => {
  if (!ok) failures++;
  console.log(
    `${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`,
  );
};

const page = await launch();
const menuState = () =>
  page.eval(`({ open: document.querySelector('${MENU}').open,
    expanded: document.querySelector('${MENU_BUTTON}').getAttribute("aria-expanded") })`);

try {
  // 1. No sideways scroll on phones or at the owner's 125% desktop.
  const layouts = [
    { width: 320, height: 780, mobile: true, scale: 3 },
    { width: 360, height: 780, mobile: true, scale: 3 },
    { width: 1536, height: 864, mobile: false, scale: 1.25 },
  ];
  // Fast-forwards the page birth to its end, so the layout is measured as
  // it rests. While a page is born its camera scale reaches a little past
  // the screen's edges (the root clips that: it cannot scroll), and after the
  // phone layouts a headless page stops advancing animations, so waiting
  // for them is not enough.
  const formed = () =>
    page.eval(`(() => {
      for (const animation of document.getAnimations()) {
        if (animation.effect?.getTiming().iterations !== Infinity) animation.finish();
      }
    })()`);
  for (const layout of layouts) {
    await page.viewport(layout.width, layout.height, layout);
    for (const route of ROUTES) {
      await page.goto(BASE + route, 200);
      await formed();
      const overflow = await page.eval(
        "document.documentElement.scrollWidth - window.innerWidth",
      );
      check(
        `no sideways scroll ${layout.width}px ${route}`,
        overflow <= 0,
        `${overflow}px`,
      );
    }
  }

  // 2. Structure and the page system on every route, phone and desktop.
  const mainWidths = new Set();
  for (const layout of [layouts[1], layouts[2]]) {
    await page.viewport(layout.width, layout.height, layout);
    const wide = layout.width >= 768;
    for (const route of ROUTES) {
      await page.goto(BASE + route, 450);
      const info = await page.eval(`(() => {
        const visible = (el) => el.checkVisibility();
        const marks = [...document.querySelectorAll("header, main, footer, nav")]
          .filter(visible)
          .map((el) => el.tagName.toLowerCase() + (el.getAttribute("aria-label") ? "[" + el.getAttribute("aria-label") + "]" : ""))
          .join(" ");
        const h1s = [...document.querySelectorAll("h1")].filter(visible);
        const text = document.body.innerText;
        const fake = (text.match(${FAKE}) || [""])[0];
        const placeholder = /PLACEHOLDER/.test(text);
        const plate = Boolean(document.querySelector("main [data-title-plate]"));
        const h1Size = h1s[0] ? parseFloat(getComputedStyle(h1s[0]).fontSize) : 0;
        const textures = [...document.querySelectorAll("*")].filter((el) => {
          const s = getComputedStyle(el);
          return s.position === "fixed" && s.backgroundImage !== "none";
        }).length;
        // Decorative SVG is hidden from screen readers (D26 draws a lot of
        // it): every svg is aria-hidden itself or inside something that is.
        const loudSvg = [...document.querySelectorAll("svg")].filter(
          (el) => !el.closest('[aria-hidden="true"]') && el.getAttribute("role") !== "img",
        ).length;
        const mainWidth = Math.round(document.querySelector("main").getBoundingClientRect().width);
        return { marks, h1: h1s.length, fake, placeholder, plate, h1Size, textures, loudSvg, mainWidth };
      })()`);
      const menuNav = route === "/lab" ? " nav[Menu]" : "";
      const expected = wide
        ? `header nav[Main] main${menuNav} footer`
        : `header main${menuNav} footer`;
      const at = `${layout.width}px ${route}`;
      check(`landmarks ${at}`, info.marks === expected, info.marks);
      check(`one h1 ${at}`, info.h1 === 1, `${info.h1}`);
      check(`no fake alarms ${at}`, info.fake === "", info.fake);
      check(`no placeholder text ${at}`, !info.placeholder);
      check(`no fixed textures ${at}`, info.textures === 0, `${info.textures}`);
      check(
        `decorative svg hidden ${at}`,
        info.loudSvg === 0,
        `${info.loudSvg}`,
      );
      if (route !== "/") check(`title plate ${at}`, info.plate);
      // The owner's rule (2026-12-06): at most one red button on any one
      // screen. Two conflict when the gap between them is smaller than the
      // viewport below the sticky header, so some scroll position shows
      // both. A red button in a sticky or fixed bar is on every screen.
      // /lab is the component sheet, which shows variants side by side.
      if (route !== "/lab") {
        const reds = await page.eval(`(() => {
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
        })()`);
        check(
          `one red button per screen ${at}`,
          reds.length === 0,
          reds.join(", "),
        );
      }
      if (wide) {
        const limit = route === "/" ? MAX_DISPLAY : MAX_TITLE;
        check(
          `h1 at most ${Math.floor(limit)} px ${at}`,
          info.h1Size <= limit,
          `${info.h1Size}px`,
        );
        mainWidths.add(info.mainWidth);
      }
    }
  }
  check(
    "every page shares one container width at 1536 px",
    mainWidths.size === 1,
    [...mainWidths].join(", "),
  );

  // 3. Keyboard: skip link and the mobile menu.
  await page.viewport(360, 780, layouts[1]);
  await page.goto(BASE + "/", 800);
  await page.press("Tab");
  check(
    "Tab 1 reaches the skip link",
    (await page.focused()).includes("Skip to content"),
    await page.focused(),
  );
  await page.press("Enter");
  check(
    "skip link moves focus to <main>",
    (await page.focused()).startsWith("main#main"),
    await page.focused(),
  );

  await page.goto(BASE + "/", 800);
  const order = [];
  for (let i = 0; i < 3; i++) {
    await page.press("Tab");
    order.push(await page.focused());
  }
  check(
    "Tab order: skip link, wordmark, Menu",
    order[1].includes("Muhammad") && order[2].includes("Menu"),
    order.join(" | "),
  );

  await page.press("Enter");
  await page.wait(450);
  const opened = await page.eval(`(() => {
    const d = document.querySelector('${MENU}');
    return { open: d.open, modal: d.matches(":modal"), inside: d.contains(document.activeElement),
             expanded: document.querySelector('${MENU_BUTTON}').getAttribute("aria-expanded") };
  })()`);
  check(
    "Enter on Menu opens a modal dialog",
    opened.open && opened.modal,
    JSON.stringify(opened),
  );
  check("focus moves inside the dialog", opened.inside, await page.focused());
  check("Menu reports aria-expanded=true", opened.expanded === "true");
  check(
    "page behind the dialog is inert",
    await page.eval(`(() => {
    const before = document.activeElement;
    document.querySelector("main a, footer a, header a")?.focus();
    return document.activeElement === before;
  })()`),
  );
  check(
    "page behind the dialog does not scroll",
    (await page.eval("getComputedStyle(document.documentElement).overflow")) ===
      "hidden",
  );

  const trail = [];
  for (let i = 0; i < 6; i++) {
    await page.press("Tab");
    trail.push(
      await page.eval(
        `document.querySelector('${MENU}').contains(document.activeElement) ? "in" : (document.activeElement === document.body ? "body" : "OUT")`,
      ),
    );
  }
  check("Tab stays inside the dialog", !trail.includes("OUT"), trail.join(" "));

  await page.press("Escape");
  await page.wait(450);
  const closed = await menuState();
  check("Esc closes the dialog", !closed.open);
  check(
    "Menu reports aria-expanded=false after Esc",
    closed.expanded === "false",
    closed.expanded,
  );
  check(
    "focus returns to the Menu button",
    (await page.focused()).includes("Menu"),
    await page.focused(),
  );

  let stale = 0;
  for (let round = 0; round < 14; round++) {
    await page.press("Enter");
    await page.wait(300);
    for (let t = 0; t < [4, 5, 6][round % 3]; t++) await page.press("Tab");
    await page.press("Escape");
    await page.wait(380);
    const state = await menuState();
    if (state.open || state.expanded !== "false") stale++;
    await page.eval(`document.querySelector('${MENU_BUTTON}').focus()`);
  }
  check(
    "aria-expanded stays in sync over 14 Esc rounds",
    stale === 0,
    `${stale} stale`,
  );

  await page.press("Enter");
  await page.wait(450);
  let guard = 0;
  while (!(await page.focused()).includes("Work") && guard++ < 6)
    await page.press("Tab");
  await page.press("Enter");
  // A scene cut now (D31): the page arrives once its box has booted.
  await page.wait(cutTotal("full") + MARGIN);
  const after = await page.eval(
    `({ path: location.pathname, open: document.querySelector('${MENU}').open })`,
  );
  check(
    "a menu link navigates and the menu closes",
    after.path === "/work" && !after.open,
    JSON.stringify(after),
  );

  // 4. Desktop navigation marks the current section.
  await page.viewport(1536, 864, layouts[2]);
  const current = () =>
    page.eval(
      `document.querySelector('nav[aria-label="Main"] a[href="/work"]').getAttribute("aria-current")`,
    );
  await page.goto(BASE + "/work", 500);
  check('Work is aria-current="page" on /work', (await current()) === "page");
  await page.goto(BASE + "/work/nexus", 500);
  check('Work is aria-current="true" on a file', (await current()) === "true");

  // 5. The archive filter follows the URL.
  await page.goto(BASE + "/work?type=software", 700);
  const filtered = await page.eval(`({
    cards: document.querySelectorAll("main ul > li").length,
    current: document.querySelector('[aria-label="Filter by category"] [aria-current="true"]')?.textContent.trim(),
  })`);
  check(
    "?type=software shows only software files",
    filtered.cards === 2 && filtered.current === "Software",
    JSON.stringify(filtered),
  );

  // 6. Old vanilla URLs redirect permanently.
  for (const [from, to] of [
    ["/index.html", "/"],
    ["/work.html", "/work"],
    ["/about.html", "/about"],
    ["/project.html?id=multithreaded-http-server", "/work/nexus"],
  ]) {
    const response = await fetch(BASE + from, { redirect: "manual" });
    const location = new URL(response.headers.get("location") ?? "", BASE)
      .pathname;
    check(
      `${from} redirects to ${to}`,
      response.status === 308 && location === to,
      `${response.status} ${location}`,
    );
  }

  // Unknown addresses get a real 404 whose page is in the HTML itself,
  // not drawn later by JavaScript (D16, fixed in Phase 7).
  for (const path of ["/work/fake", "/work/nexus-2", "/nope"]) {
    const response = await fetch(BASE + path);
    const html = await response.text();
    check(
      `${path} is a 404 with its heading in the HTML`,
      // The heading's text sits in its lock-in body (SliceText, D31).
      response.status === 404 &&
        /<h1[^>]*>(?:<span[^>]*>)?Page not found/.test(html),
      `${response.status}`,
    );
  }

  // 7. Motion (Phase 6). A fresh browser: after the phone layouts above,
  // a headless page stops advancing animations (measured 2026-12-08), and
  // these wait for reveals to finish.
  const reveals = await launch();
  const scrollThrough = () =>
    reveals.eval(`(async () => {
      for (let y = 0; y <= document.documentElement.scrollHeight; y += innerHeight / 2) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      await new Promise((r) => setTimeout(r, 1200));
    })()`);
  for (const route of ["/", "/work", "/work/project-talos", "/about"]) {
    await reveals.viewport(1536, 864, layouts[2]);
    await reveals.goto(BASE + route, 300);
    // Content first: nothing in view at load is hidden.
    const hiddenAtLoad =
      await reveals.eval(`[...document.querySelectorAll("[data-reveal]")]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; })
      .filter((el) => getComputedStyle(el).opacity !== "1").length`);
    check(
      `content first: nothing in view hidden at load ${route}`,
      hiddenAtLoad === 0,
      `${hiddenAtLoad}`,
    );
    await reveals.eval(`window.__cls = 0; new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__cls += entry.value;
    }).observe({ type: "layout-shift", buffered: true })`);
    await scrollThrough();
    const after = await reveals.eval(`({
      unrevealed: [...document.querySelectorAll("[data-reveal]")].filter((el) => getComputedStyle(el).opacity !== "1").length,
      cls: Math.round(window.__cls * 1000) / 1000,
    })`);
    check(
      `every block revealed after scrolling ${route}`,
      after.unrevealed === 0,
      `${after.unrevealed} hidden`,
    );
    check(
      `layout shift under 0.1 ${route}`,
      after.cls < 0.1,
      `CLS ${after.cls}`,
    );
  }

  // The toggle persists, survives a reload and switches CSS motion off too.
  await reveals.goto(BASE + "/", 500);
  await reveals.eval(
    `document.querySelector("footer button[aria-pressed]").click()`,
  );
  await reveals.wait(200);
  const toggled = await reveals.eval(`({
    attr: document.documentElement.dataset.motion,
    pressed: document.querySelector("footer button[aria-pressed]").getAttribute("aria-pressed"),
    stored: localStorage.getItem("motion"),
  })`);
  check(
    "toggle marks <html> and saves the choice",
    toggled.attr === "reduced" &&
      toggled.pressed === "true" &&
      toggled.stored === "reduced",
    JSON.stringify(toggled),
  );
  await reveals.goto(BASE + "/work", 500);
  const persisted = await reveals.eval(`({
    attr: document.documentElement.dataset.motion,
    transition: getComputedStyle(document.querySelector('nav[aria-label="Main"] a')).transitionDuration,
  })`);
  check(
    "choice survives a reload, CSS transitions off",
    persisted.attr === "reduced" && persisted.transition === "0s",
    JSON.stringify(persisted),
  );
  await reveals.eval(
    `document.querySelector("footer button[aria-pressed]").click()`,
  );
  await reveals.wait(200);
  check(
    "toggle turns full motion back on",
    (await reveals.eval(
      "document.documentElement.dataset.motion ?? 'full'",
    )) === "full",
  );

  // With the operating system asking for reduced motion, reveals do not move.
  await reveals.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await reveals.goto(BASE + "/about", 400);
  const moved = await reveals.eval(`(async () => {
    const last = [...document.querySelectorAll("[data-reveal]")].at(-1);
    last.scrollIntoView({ block: "center" });
    await new Promise((r) => setTimeout(r, 120));
    return getComputedStyle(last).transform;
  })()`);
  check(
    "reduced motion: reveals fade without moving",
    moved === "none" || moved === "matrix(1, 0, 0, 1, 0, 0)",
    moved,
  );
  await reveals.send("Emulation.setEmulatedMedia", { features: [] });
  await reveals.close();

  // 8. No heading splits a word across two lines (the overflow safety net
  // wraps long words rather than scrolling sideways, but a heading must
  // never need it). A word that wraps has more than one line box.
  for (const layout of layouts) {
    await page.viewport(layout.width, layout.height, layout);
    for (const route of ROUTES) {
      await page.goto(BASE + route, 400);
      const split = await page.eval(`(() => {
        const found = [];
        for (const heading of document.querySelectorAll("h1, h2, h3")) {
          if (!heading.checkVisibility()) continue;
          const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            for (const match of node.data.matchAll(/\\S+/g)) {
              const range = document.createRange();
              range.setStart(node, match.index);
              range.setEnd(node, match.index + match[0].length);
              const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
              if (lines.size > 1) found.push(match[0]);
            }
          }
        }
        return found;
      })()`);
      check(
        `no word split across lines ${layout.width}px ${route}`,
        split.length === 0,
        split.join(", "),
      );
    }
  }

  // 9. Scene cuts between pages (Phase 7, D29, reworked in D31). A fresh
  // browser: these time animations, which a long-lived session stops
  // delivering (see below). Timings come from the choreography.
  const scenes = await launch();
  try {
    await scenes.viewport(1440, 900, layouts[2]);
    await scenes.goto(BASE + "/", 600);
    // Record each cut: the overlay's states (with the path and what the
    // box says at each), the click, and every view transition with its
    // animations.
    const record = () =>
      scenes.eval(`(() => {
        window.__cut = { marks: [], vts: [], clickAt: null };
        if (window.__recording) return;
        window.__recording = true;
        const overlay = document.querySelector(".cut");
        addEventListener("click", () => {
          if (window.__cut.clickAt === null) window.__cut.clickAt = performance.now();
        }, true);
        new MutationObserver(() => {
          window.__cut.marks.push({
            t: performance.now(),
            cut: overlay.dataset.cut ?? null,
            state: overlay.dataset.cutState ?? null,
            title: overlay.querySelector(".cut-title")?.textContent ?? null,
            tag: overlay.querySelector(".cut-tag")?.textContent ?? null,
            path: location.pathname,
          });
        }).observe(overlay, { attributes: true, attributeFilter: ["data-cut", "data-cut-state"] });
        const start = document.startViewTransition.bind(document);
        document.startViewTransition = (arg) => {
          const transition = start(arg);
          const vt = { t: performance.now(), scene: document.documentElement.dataset.scene ?? null };
          window.__cut.vts.push(vt);
          transition.ready.then(() => {
            vt.animations = document.getAnimations()
              .map((a) => (a.effect?.pseudoElement ?? "") + " " + (a.animationName ?? ""))
              .filter((name) => name.startsWith("::view-transition"));
          }, () => {});
          return transition;
        };
      })()`);
    // The recorded cut, in ms from the click.
    const recorded = async () => {
      const { marks, vts, clickAt } = await scenes.eval("window.__cut");
      const from = (t) => (t == null ? null : Math.round(t - clickAt));
      const cover = marks.find((mark) => mark.state === "cover");
      const reveal = marks.find((mark) => mark.state === "reveal");
      const done = marks.find((mark, index) => index > 0 && mark.cut === null);
      return {
        kind: cover?.cut ?? null,
        coverPath: cover?.path ?? null,
        revealPath: reveal?.path ?? null,
        title: reveal?.title ?? null,
        tag: reveal?.tag ?? null,
        swapAt: from(vts[0]?.t),
        total: from(done?.t),
        scene: vts[0]?.scene ?? null,
        // Every view transition of the navigation: React can start a
        // second one, which cancels the first before its animations run.
        animations: vts.flatMap((vt) => vt.animations ?? []),
      };
    };
    const nav = (href) => `nav[aria-label="Main"] a[href="${href}"]`;
    const settled = () =>
      scenes.eval(`({
        path: location.pathname,
        h1: getComputedStyle(document.querySelector("main h1")).opacity,
        cutRunning: Boolean(document.activeViewTransition) || Boolean(document.querySelector(".cut")?.dataset.cut),
      })`);

    // The overlay has gone and nothing is left marked once a cut is over.
    const overlayGone = () =>
      scenes.eval(
        `!document.querySelector(".cut")?.dataset.cut && !document.documentElement.dataset.scene`,
      );

    await record();
    await scenes.click(nav("/work"));
    await scenes.wait(cutTotal("full") + MARGIN);
    let cut = await recorded();
    check(
      `a link plays the full cut on a first visit: the destination's box, then its page, done under ${cutTotal("full") + MARGIN} ms`,
      cut.kind === "full" &&
        cut.title === "Work" &&
        cut.coverPath === "/" &&
        cut.revealPath === "/work" &&
        cut.total !== null &&
        cut.total < cutTotal("full") + MARGIN,
      JSON.stringify(cut),
    );
    check(
      "the pages swap only once the box has booted and the screen is still",
      cut.swapAt !== null && cut.swapAt >= cutChoreography.full.push - 40,
      `swap at ${cut.swapAt} ms, push at ${cutChoreography.full.push} ms`,
    );
    check(
      "a cut never animates the page snapshots (the overlay covers the swap)",
      !cut.animations.some((name) => /scene-fade|cover-/.test(name)),
      cut.animations.join(" | "),
    );
    check("the full cut leaves no overlay behind", await overlayGone());

    await record();
    await scenes.click('a[href="/work/nexus"]');
    await scenes.wait(cutTotal("full") + MARGIN);
    const landed = await scenes.eval(
      `({ y: scrollY, focus: document.activeElement?.id, path: location.pathname })`,
    );
    check(
      "a card opens its case study at the top, focus on <main>",
      landed.path === "/work/nexus" &&
        landed.y === 0 &&
        landed.focus === "main",
      JSON.stringify(landed),
    );

    await scenes.eval("history.back()");
    await scenes.wait(1500);
    const back = await settled();
    await scenes.eval("history.forward()");
    await scenes.wait(1500);
    const forward = await settled();
    check(
      "back and forward work and leave the page visible",
      back.path === "/work" &&
        forward.path === "/work/nexus" &&
        back.h1 === "1" &&
        forward.h1 === "1" &&
        !back.cutRunning &&
        !forward.cutRunning,
      JSON.stringify({ back, forward }),
    );

    await scenes.click(nav("/about"));
    await scenes.wait(cutTotal("full") + MARGIN);
    await record();
    await scenes.click(nav("/work"));
    await scenes.wait(cutTotal("short") + MARGIN);
    cut = await recorded();
    check(
      `a repeat visit plays the short cut, tagged with the destination, done under ${cutTotal("short") + MARGIN} ms`,
      cut.kind === "short" &&
        cut.tag?.includes("Work") &&
        cut.revealPath === "/work" &&
        cut.total !== null &&
        cut.total < cutTotal("short") + MARGIN,
      JSON.stringify(cut),
    );
    check("the short cut leaves no overlay behind", await overlayGone());

    await record();
    await scenes.eval(`sessionStorage.removeItem("scenes")`);
    await scenes.click(nav("/contact"));
    await scenes.wait(120);
    await scenes.press("Tab");
    await scenes.wait(400);
    cut = await recorded();
    check(
      "any key fast-forwards a cut: the page is there at once, overlay gone",
      cut.kind === "full" &&
        cut.total !== null &&
        cut.total < 500 &&
        (await settled()).path === "/contact" &&
        (await overlayGone()),
      JSON.stringify({ kind: cut.kind, total: cut.total }),
    );

    await scenes.eval(`sessionStorage.removeItem("scenes")`);
    await scenes.click(nav("/about"));
    await scenes.wait(300);
    await scenes.click(nav("/work"));
    await scenes.wait(cutTotal("full") + MARGIN);
    check(
      "a click mid-cut goes to the new destination",
      (await settled()).path === "/work",
      (await settled()).path,
    );

    await scenes.send("Target.setDiscoverTargets", { discover: true });
    // The site's own tabs only: headless Edge keeps internal pages of its
    // own (edge://sync-confirmation-dialog/), which come and go.
    const tabs = async () =>
      (await scenes.send("Target.getTargets")).targetInfos.filter(
        (target) => target.type === "page" && target.url.startsWith(BASE),
      ).length;
    const tabsBefore = await tabs();
    await scenes.click(nav("/about"), 2);
    await scenes.wait(1000);
    const afterCtrl = { tabs: await tabs(), ...(await settled()) };
    check(
      "Ctrl-click opens a new tab and stays",
      afterCtrl.tabs === tabsBefore + 1 && afterCtrl.path === "/work",
      JSON.stringify({ before: tabsBefore, ...afterCtrl }),
    );

    // The new tab can leave this one in the background, and a browser
    // skips view transitions in a hidden page: bring it back first.
    await scenes.send("Page.bringToFront");
    await scenes.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    await record();
    await scenes.click(nav("/contact"));
    await scenes.wait(800);
    cut = await recorded();
    check(
      "reduced motion: no cut, the pages crossfade without moving",
      cut.kind === null &&
        cut.scene === "reduced" &&
        cut.animations.some((name) => name.includes("scene-fade")) &&
        (await settled()).path === "/contact",
      JSON.stringify({ scene: cut.scene, animations: cut.animations }),
    );
  } finally {
    await scenes.close();
  }

  // 10. The intro (Phase 7, reworked in D29 to D31), in a browser that has
  // not seen it.
  const intro = await launch({ intro: true });
  try {
    await intro.viewport(1440, 900, layouts[2]);
    const introState = () =>
      intro.eval(`({
        state: document.documentElement.dataset.intro ?? null,
        shown: document.querySelector(".intro") ? getComputedStyle(document.querySelector(".intro")).display !== "none" : false,
        mark: document.querySelector("[data-brand-mark]") ? getComputedStyle(document.querySelector("[data-brand-mark]")).visibility : "loading",
        t: Math.round(performance.now()),
      })`);
    // Watch it play: which states it passes through, and when it ends.
    const watch = async () => {
      const seen = [];
      for (let i = 0; i < 200; i++) {
        const now = await introState();
        if (seen.at(-1)?.state !== now.state) seen.push(now);
        if (now.state === null && seen.length > 1) break;
        await intro.wait(40);
      }
      return seen;
    };

    await intro.send("Page.navigate", { url: BASE + "/" });
    await intro.wait(60);
    const timeline = await watch();
    const playing = timeline.find((step) => step.state === "play");
    const ended = timeline.at(-1);
    check(
      "the intro plays on a session's first page",
      Boolean(playing?.shown) && playing.mark === "hidden",
      JSON.stringify(timeline),
    );
    // Its clock ends it (D31: about 4.9 s, the owner's call, 2026-12-08),
    // with the same headless margin as the cuts.
    check(
      `the intro ends with its timeline (${introChoreography.total} ms) and hands over to the header mark`,
      ended.state === null &&
        !ended.shown &&
        ended.mark === "visible" &&
        ended.t - playing.t < introChoreography.total + MARGIN,
      `${ended.t - (playing?.t ?? 0)} ms`,
    );

    await intro.goto(BASE + "/work", 100);
    const again = await introState();
    check(
      "the intro shows once per session",
      again.state === null && !again.shown,
      JSON.stringify(again),
    );

    await intro.eval(`sessionStorage.removeItem("intro")`);
    await intro.send("Page.navigate", { url: BASE + "/about" });
    await intro.wait(300);
    await intro.press("Tab");
    await intro.wait(250);
    const skipped = await introState();
    check(
      "any key skips the intro",
      skipped.state === null && !skipped.shown,
      JSON.stringify(skipped),
    );

    await intro.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    await intro.eval(`sessionStorage.removeItem("intro")`);
    await intro.send("Page.navigate", { url: BASE + "/" });
    await intro.wait(60);
    const still = await watch();
    check(
      "reduced motion: a still mark that fades",
      still.some((step) => step.state === "still") &&
        still.some((step) => step.state === "fade") &&
        still.at(-1).state === null,
      still.map((step) => step.state).join(" > "),
    );
    await intro.send("Emulation.setEmulatedMedia", { features: [] });

    await intro.send("Emulation.setScriptExecutionDisabled", { value: true });
    await intro.eval(`sessionStorage.removeItem("intro")`);
    await intro.goto(BASE + "/", 300);
    check(
      "without JavaScript the intro never covers the page",
      !(await introState()).shown,
    );
  } finally {
    await intro.close();
  }

  // 11. The contact form (Phase 8), in a fresh browser on a phone.
  // Every message the checks send fills in the honeypot, so the server
  // drops it as spam: running verify never emails anyone, even against a
  // deployment with Resend set up.
  const comms = await launch();
  try {
    await comms.viewport(360, 780, layouts[1]);
    const posts = [];
    comms.on("Network.requestWillBeSent", ({ request }) => {
      if (request.method === "POST") posts.push(request.url);
    });
    await comms.send("Network.enable");
    const network = (conditions) =>
      comms.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 0,
        downloadThroughput: -1,
        uploadThroughput: -1,
        ...conditions,
      });
    // Polls until `expression` is truthy (a no-JS post reloads the page,
    // which briefly has nothing to evaluate).
    const waitFor = async (target, expression, timeout = 4000) => {
      for (let waited = 0; waited < timeout; waited += 100) {
        try {
          if (await target.eval(expression)) return true;
        } catch {
          // The page is loading.
        }
        await target.wait(100);
      }
      return false;
    };
    const form = (target) =>
      target.eval(`(() => {
        const q = (s) => document.querySelector(s);
        const field = (id) => {
          const el = q("#contact-" + id);
          return el && { value: el.value, invalid: el.getAttribute("aria-invalid") === "true",
            error: q("#contact-" + id + "-error")?.textContent ?? null, labelled: el.labels.length === 1 };
        };
        return {
          name: field("name"), email: field("email"), message: field("message"),
          notice: q("[role=status]")?.textContent ?? null,
          button: q("form button[type=submit]")?.textContent ?? null,
          busy: q("form button[type=submit]")?.getAttribute("aria-disabled") === "true",
          heading: q("main h3[tabindex]")?.textContent ?? null,
          focus: document.activeElement?.id || document.activeElement?.tagName.toLowerCase(),
        };
      })()`);
    const fill = async (name, email, message) => {
      for (const [id, text] of [
        ["name", name],
        ["email", email],
        ["message", message],
      ]) {
        await comms.eval(`document.querySelector("#contact-${id}").focus()`);
        await comms.type(text);
      }
      await comms.eval(
        `document.querySelector("#contact-website").value = "verify"`,
      );
    };

    await comms.goto(BASE + "/contact", 600);
    const blank = await form(comms);
    const trap = await comms.eval(`(() => {
      // The wrapper clips the field, so its box is what anyone can see.
      // Its layout size, not its drawn one: while the page is born the
      // camera scales the whole page a little (D33).
      const el = document.querySelector("#contact-website");
      const wrapper = el.closest("[aria-hidden=true]");
      const clipped = wrapper && getComputedStyle(wrapper).overflow === "hidden";
      return { hidden: Boolean(wrapper), size: clipped ? wrapper.offsetWidth * wrapper.offsetHeight : Infinity, tab: el.tabIndex };
    })()`);
    check(
      "every contact field has a label; the honeypot is hidden from everyone",
      blank.name.labelled &&
        blank.email.labelled &&
        blank.message.labelled &&
        trap.hidden &&
        trap.size <= 1 &&
        trap.tab === -1,
      JSON.stringify(trap),
    );

    await comms.click("form button[type=submit]");
    await comms.wait(150);
    const empty = await form(comms);
    check(
      "the browser rejects an empty form without a request, and focuses the first field",
      empty.name.invalid &&
        empty.email.invalid &&
        empty.message.invalid &&
        empty.focus === "contact-name" &&
        posts.length === 0,
      `${empty.focus}, ${posts.length} posts`,
    );

    await comms.type("Ada");
    await comms.wait(80);
    check(
      "an error clears as soon as its field is fixed",
      !(await form(comms)).name.invalid,
    );

    await comms.eval(`document.querySelector("#contact-name").value = ""`);
    await fill("Ada", "ada@example.com", "A message from npm run verify.");
    await network({ latency: 500 });
    await comms.click("form button[type=submit]");
    await comms.wait(150);
    const transmitting = await form(comms);
    check(
      "while sending, the button says so and ignores more presses",
      transmitting.button === "Sending" && transmitting.busy,
      JSON.stringify(transmitting.button),
    );
    await waitFor(comms, `document.querySelector("main h3[tabindex]")`);
    await network({});
    const received = await form(comms);
    check(
      "a sent message shows the confirmation, with focus on it",
      received.heading === "Message sent" &&
        received.focus === "h3" &&
        posts.length === 1,
      `${received.heading}, focus ${received.focus}, ${posts.length} posts`,
    );

    await comms.click("main a[href='/contact']");
    await comms.wait(200);
    const again = await form(comms);
    check(
      "Send another message gives a blank form, focused",
      again.name?.value === "" &&
        again.message?.value === "" &&
        again.focus === "contact-name",
      again.focus,
    );

    await fill("Ada", "ada@example.com", "A message sent while offline.");
    await network({ offline: true });
    await comms.click("form button[type=submit]");
    await waitFor(
      comms,
      `document.querySelector("[role=status]").textContent.includes("not sent")`,
    );
    await network({});
    const failed = await form(comms);
    check(
      "a dropped connection shows the failure and keeps the message",
      failed.notice?.includes("Your message was not sent") &&
        failed.message?.value === "A message sent while offline.",
      failed.notice,
    );
  } finally {
    await comms.close();
  }

  // Without JavaScript the browser posts the form itself, so the server's
  // own check is the only one.
  const plain = await launch();
  try {
    await plain.viewport(360, 780, layouts[1]);
    await plain.send("Emulation.setScriptExecutionDisabled", { value: true });
    await plain.goto(BASE + "/contact", 300);
    const post = async (values) => {
      await plain.eval(`(() => {
        const values = ${JSON.stringify(values)};
        for (const [id, value] of Object.entries(values)) document.querySelector("#contact-" + id).value = value;
        document.querySelector("form[aria-label]").requestSubmit();
      })()`);
      await plain.wait(300);
      for (let i = 0; i < 40; i++) {
        try {
          if (await plain.eval(`document.readyState === "complete"`)) break;
        } catch {
          // Still loading.
        }
        await plain.wait(100);
      }
    };
    const plainForm = () =>
      plain.eval(`(() => ({
        email: document.querySelector("#contact-email")?.value ?? null,
        emailError: document.querySelector("#contact-email-error")?.textContent ?? null,
        messageError: document.querySelector("#contact-message-error")?.textContent ?? null,
        heading: document.querySelector("main h3[tabindex]")?.textContent ?? null,
      }))()`);

    await post({ name: "Ada", email: "not-an-email", message: "Short" });
    const rejected = await plainForm();
    check(
      "the server rejects invalid input and keeps what was typed",
      rejected.email === "not-an-email" &&
        Boolean(rejected.emailError) &&
        Boolean(rejected.messageError),
      `${rejected.emailError} / ${rejected.messageError}`,
    );

    await post({
      email: "ada@example.com",
      message: "A message from npm run verify, without JavaScript.",
      website: "verify",
    });
    check(
      "without JavaScript the form still sends",
      (await plainForm()).heading === "Message sent",
    );
  } finally {
    await plain.close();
  }

  // Frame rate while revealing, on a phone with the CPU slowed 4x, measured
  // in a fresh browser like a new visitor's. (After minutes of scripted
  // navigation the long-lived session stopped delivering animation frames.)
  // Reported only: headless rendering differs from a real phone's GPU.
  const fresh = await launch();
  await fresh.viewport(360, 780, layouts[1]);
  await fresh.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await fresh.goto(BASE + "/work", 600);
  // Gaps between consecutive frame timestamps. (Measuring from
  // performance.now() is wrong: a frame's timestamp marks when it started,
  // which can be earlier.)
  const fps = await fresh.eval(`(async () => {
    const stamps = [];
    let running = true;
    const tick = (now) => { stamps.push(now); if (running) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    for (let y = 0; y < document.documentElement.scrollHeight; y += 260) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 160));
    }
    await new Promise((r) => setTimeout(r, 600));
    running = false;
    const gaps = stamps.slice(1).map((t, i) => t - stamps[i]).sort((a, b) => a - b);
    if (gaps.length === 0) return { average: 0, p95: 0 };
    const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    return { average: Math.round(1000 / mean), p95: Math.round(gaps[Math.floor(gaps.length * 0.95)]) };
  })()`);
  // The same during a full scene cut (D29): the data columns, the screen
  // and the page snapshots, from a click on a file until it has settled.
  await fresh.eval(`scrollTo(0, 0)`);
  await fresh.wait(400);
  await fresh.eval(`(() => {
    window.__stamps = [];
    window.__running = true;
    const tick = (now) => { window.__stamps.push(now); if (window.__running) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  })()`);
  await fresh.click('main a[href="/work/nexus"]');
  await fresh.wait(1800);
  const cutFps = await fresh.eval(`(() => {
    window.__running = false;
    const stamps = window.__stamps;
    const gaps = stamps.slice(1).map((t, i) => t - stamps[i]).sort((a, b) => a - b);
    if (gaps.length === 0) return { average: 0, p95: 0 };
    const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    return { average: Math.round(1000 / mean), p95: Math.round(gaps[Math.floor(gaps.length * 0.95)]) };
  })()`);
  await fresh.close();
  console.log(
    `INFO  frame rate on /work, phone, CPU 4x slower: ${fps.average} fps average, 95th percentile frame ${fps.p95} ms`,
  );
  console.log(
    `INFO  frame rate during a full cut, phone, CPU 4x slower: ${cutFps.average} fps average, 95th percentile frame ${cutFps.p95} ms`,
  );
} finally {
  await page.close();
}

console.log(
  failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`,
);
process.exit(failures === 0 ? 0 : 1);
