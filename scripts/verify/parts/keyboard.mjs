// Everything works from the keyboard: the skip link, the phone menu, the
// archive browser, and a focus that can always be seen.
import { cutTotal } from "../../../src/lib/choreography.ts";
import {
  BASE,
  LAYOUTS,
  MARGIN,
  MENU,
  MENU_BUTTON,
  resize,
} from "../common.mjs";

/** Is the focused element marked, on the screen, and not under another? */
const SEEN = `(async () => {
  // The marks fade in, and the page may still be scrolling to it.
  await new Promise((r) => setTimeout(r, 60));
  const el = document.activeElement;
  if (el === document.body) return null;
  const style = getComputedStyle(el);
  const outlined = style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 1;
  // Buttons and fields have corner brackets instead of an outline.
  const brackets = [...el.children, ...(el.closest('[class*="/field"]')?.children ?? [])].filter((child) => child.querySelector(":scope > .border-current"));
  const r = el.getBoundingClientRect();
  const [left, right] = [Math.max(r.left, 0), Math.min(r.right, innerWidth)];
  const [top, bottom] = [Math.max(r.top, 0), Math.min(r.bottom, innerHeight)];
  // Nine points of what is on the screen: how many show the element?
  let shown = 0;
  if (right > left && bottom > top)
    for (const x of [0.1, 0.5, 0.9])
      for (const y of [0.15, 0.5, 0.85]) {
        const hit = document.elementFromPoint(left + (right - left) * x, top + (bottom - top) * y);
        if (hit && (el.contains(hit) || hit.contains(el))) shown += 1;
      }
  return {
    name: (el.getAttribute("aria-label") || el.textContent || el.id).trim().replace(/\\s+/g, " ").slice(0, 32),
    marked: outlined || brackets.some((mark) => getComputedStyle(mark).opacity === "1"),
    shown,
  };
})()`;

export async function keyboard({ check, open }) {
  const page = await open();
  const menuState = () =>
    page.eval(
      `({ open: document.querySelector('${MENU}').open, expanded: document.querySelector('${MENU_BUTTON}').getAttribute("aria-expanded") })`,
    );

  await resize(page, LAYOUTS[360]);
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
  await page.wait(cutTotal("full") + MARGIN);
  const after = await page.eval(
    `({ path: location.pathname, open: document.querySelector('${MENU}').open })`,
  );
  check(
    "a menu link navigates and the menu closes",
    after.path === "/work" && !after.open,
    JSON.stringify(after),
  );
}

/** Down each page with Tab and back up: the focus is always in sight. */
export async function focus({ check, open }) {
  const page = await open();
  // The archive browser: focus shows the file, as the pointer does.
  await resize(page, LAYOUTS[1536]);
  await page.goto(BASE + "/work", 700);
  const panes = [];
  for (let i = 0; i < 24; i++) {
    await page.press("Tab");
    if (
      !(await page.eval(
        `document.activeElement.classList.contains("browser-file")`,
      ))
    )
      continue;
    await page.wait(500);
    panes.push(
      await page.eval(`(() => {
        // Its object and its summary.
        const shown = [...document.querySelectorAll(".browser > li")].filter((li) =>
          [...li.querySelectorAll(".browser-view, .browser-about")].some((part) => {
            const { visibility, opacity } = getComputedStyle(part);
            return visibility === "visible" && opacity === "1";
          }),
        );
        return shown.length === 1 && shown[0].contains(document.activeElement);
      })()`),
    );
  }
  check(
    "focus on a file in the archive shows that file, and only that one",
    panes.length > 1 && panes.every(Boolean),
    panes.join(" "),
  );

  for (const route of ["/", "/work", "/about", "/contact", "/work/nexus"]) {
    await page.goto(BASE + route, 700);
    for (const [way, shift] of [
      ["down", false],
      ["up", true],
    ]) {
      const lost = [];
      let stops = 0;
      for (let i = 0; i < 40; i++) {
        await page.press("Tab", { shift });
        const at = await page.eval(SEEN);
        if (!at) break;
        stops += 1;
        if (!at.marked) lost.push(`${at.name}: no mark`);
        else if (at.shown < 5)
          lost.push(`${at.name}: ${at.shown} of 9 in sight`);
      }
      check(
        `Tab ${way} ${route}: the focus is marked and in sight`,
        stops > 3 && lost.length === 0,
        `${stops} stops${lost.length ? `, ${lost.join(" | ")}` : ""}`,
      );
    }
  }
}
