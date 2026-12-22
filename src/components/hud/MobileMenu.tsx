"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { stepBack } from "@/lib/space-store";
import { MobileMenuPanel } from "./MobileMenuPanel";

const DIALOG_ID = "site-menu";
const TITLE_ID = "site-menu-title";

/**
 * The phone navigation: a full-screen menu.
 *
 * It is a native <dialog> opened with showModal(), so the browser handles
 * the hard parts of an accessible dialog: focus moves inside, Esc closes
 * it, focus returns to the Menu button afterwards, and everything behind
 * it becomes inert (unreachable by keyboard, pointer and screen reader).
 *
 * The fade is CSS: `starting:` (@starting-style) gives the entry state,
 * and `transition-discrete` keeps the dialog visible while it fades out.
 * A fade is allowed with reduced motion, so it needs no motion-safe guard.
 *
 * Over the live space (D37) the menu is glass, as a game's pause screen
 * is: the page gives way, the camera steps back, and the page's own set
 * stands behind the links (space.css, `.site-menu`). Without the space the
 * menu is plain black.
 */
export function MobileMenu() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const close = useCallback(() => dialogRef.current?.close(), []);

  // Mirror the dialog's real state into aria-expanded. The `open` attribute
  // is the truth: it changes whatever closed the dialog (Esc, Close, a link,
  // the browser). Watching it is sturdier than the `close` event, which
  // Chromium skipped after Esc in about 1 of 3 automated runs (D19).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const observer = new MutationObserver(() => setOpen(dialog.open));
    observer.observe(dialog, { attributes: true, attributeFilter: ["open"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => stepBack(open), [open]);

  // Any route change closes the menu, including the browser's back button.
  useEffect(() => {
    close();
  }, [pathname, close]);

  // From 768 px the inline navigation takes over, so the menu closes.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 48rem)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) close();
    };
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, [close]);

  return (
    <>
      <Button
        variant="outline"
        className="md:hidden"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={DIALOG_ID}
        onClick={() => dialogRef.current?.showModal()}
      >
        Menu
      </Button>
      <dialog
        id={DIALOG_ID}
        ref={dialogRef}
        aria-labelledby={TITLE_ID}
        className="site-menu m-0 size-full max-h-none max-w-none p-3 text-bone opacity-0 transition-[opacity,display,overlay] transition-discrete duration-(--duration-panel) ease-out-strong open:opacity-100 starting:open:opacity-0"
      >
        <MobileMenuPanel titleId={TITLE_ID} onClose={close} />
      </dialog>
    </>
  );
}
