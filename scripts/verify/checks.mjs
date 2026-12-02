// Accessibility, layout and restraint checks against a running site.
// Usage: `npm run build && npm run start`, then in a second terminal
// `npm run verify`. Set VERIFY_URL to check another address.
import { launch } from "./cdp.mjs";

const BASE = process.env.VERIFY_URL ?? "http://localhost:3000";
const ROUTES = [
  "/",
  "/work",
  "/work/nexus",
  "/work/project-talos",
  "/about",
  "/contact",
  "/lab",
  "/work/fake",
  "/nope",
];
// D20: the system voice stays quiet. These words read as game-UI jargon.
const BANNED = /\b(uplink|deployment|paused|sector|override|neural|status)\b/i;
const MONO_BUDGET = 3;
const MENU = "dialog#site-menu";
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
  for (const layout of layouts) {
    await page.viewport(layout.width, layout.height, layout);
    for (const route of ROUTES) {
      await page.goto(BASE + route, 450);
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

  // 2. Structure and restraint on every route, phone and desktop.
  for (const layout of [layouts[1], layouts[2]]) {
    await page.viewport(layout.width, layout.height, layout);
    const wide = layout.width >= 768;
    for (const route of ROUTES) {
      await page.goto(BASE + route, 450);
      const info = await page.eval(`(() => {
        const visible = (el) => el.checkVisibility();
        const inView = (el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
        };
        const marks = [...document.querySelectorAll("header, main, footer, nav")]
          .filter(visible)
          .map((el) => el.tagName.toLowerCase() + (el.getAttribute("aria-label") ? "[" + el.getAttribute("aria-label") + "]" : ""))
          .join(" ");
        const h1 = [...document.querySelectorAll("h1")].filter(visible).length;
        const banned = (document.body.innerText.match(${BANNED}) || [""])[0];
        // A repeated list (a card grid) counts once: the budget is about
        // decoration density, not about how many files are listed.
        const labels = [...document.querySelectorAll(".type-label, .type-micro")]
          .filter((el) => visible(el) && inView(el) && !el.closest("[data-brand]"));
        const mono = labels.filter((el) => !el.closest("li")).length
          + (labels.some((el) => el.closest("li")) ? 1 : 0);
        const textures = [...document.querySelectorAll("*")].filter((el) => {
          const s = getComputedStyle(el);
          return s.position === "fixed" && s.backgroundImage !== "none";
        }).length;
        return { marks, h1, banned, mono, textures };
      })()`);
      const menuNav = route === "/lab" ? " nav[Menu]" : "";
      const expected = wide
        ? `header nav[Main] main${menuNav} footer`
        : `header main${menuNav} footer`;
      const at = `${layout.width}px ${route}`;
      check(`landmarks ${at}`, info.marks === expected, info.marks);
      check(`one h1 ${at}`, info.h1 === 1, `${info.h1}`);
      check(`no status jargon ${at}`, info.banned === "", info.banned);
      check(`no fixed textures ${at}`, info.textures === 0, `${info.textures}`);
      if (route !== "/lab") {
        check(
          `at most ${MONO_BUDGET} mono labels in view ${at}`,
          info.mono <= MONO_BUDGET,
          `${info.mono}`,
        );
      }
    }
  }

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
  await page.wait(900);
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
    filtered.cards === 1 && filtered.current === "Software",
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
} finally {
  await page.close();
}

console.log(
  failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`,
);
process.exit(failures === 0 ? 0 : 1);
