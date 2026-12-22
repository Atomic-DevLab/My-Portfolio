"use client";

import type { ComponentProps, FocusEvent } from "react";

/**
 * Focus must never be out of sight. A covered sheet is still on the screen
 * as far as the browser knows (it is sticky), so going back through the
 * stack with Shift + Tab would focus sheets that lie under another. This
 * scrolls back to where the sheet had the screen to itself: where its
 * place in the list meets the line it stops at.
 */
function uncover(event: FocusEvent<HTMLOListElement>) {
  const sheets = [...event.currentTarget.children];
  const index = sheets.findIndex((sheet) => sheet.contains(event.target));
  const next = sheets[index + 1];
  if (!next || !event.target.matches(":focus-visible")) return;
  const { bottom } = sheets[index].getBoundingClientRect();
  if (next.getBoundingClientRect().top >= bottom) return;

  const gap = parseFloat(getComputedStyle(next).marginTop);
  const place = sheets
    .slice(0, index)
    .reduce(
      (top, sheet) => top + sheet.getBoundingClientRect().height + gap,
      event.currentTarget.getBoundingClientRect().top,
    );
  const stop = parseFloat(getComputedStyle(sheets[index]).top);
  window.scrollBy({ top: place - stop, behavior: "instant" });
}

/** The list the stack is made of (FileSheet.tsx): its sheets are rendered
 *  on the server and passed in. */
export function SheetList(props: ComponentProps<"ol">) {
  return <ol {...props} onFocus={uncover} />;
}
