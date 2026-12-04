"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  type SyntheticEvent,
} from "react";
import { sendMessage } from "@/app/contact/actions";
import { Frame } from "@/components/frames/Frame";
import { chamfer } from "@/components/frames/tokens";
import { DecodeText } from "@/components/motion/DecodeText";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { contact } from "@/content/contact";
import { cn } from "@/lib/cn";
import {
  fieldNames,
  initialContactState,
  isFieldName,
  readContactForm,
  trap,
  validateContact,
  type ContactState,
  type FieldErrors,
  type FieldName,
} from "@/lib/contact/form";

const copy = contact.form;
const frameShape = { cuts: { tl: chamfer.lg, br: chamfer.lg } };

type Phase = keyof typeof copy.phases;

const firstInvalid = (errors: FieldErrors) =>
  fieldNames.find((name) => errors[name]) ?? null;

/**
 * Comms: the contact form (Phase 8, D25).
 *
 * It works in two ways, and both use the same Server Action:
 *
 * 1. Without JavaScript (or before it loads), the browser posts the form
 *    like any HTML form. The server runs `sendMessage` and renders this page
 *    again with the result: `useActionState` hands it in as `posted`.
 *
 * 2. With JavaScript, `handleSubmit` takes over: it checks the fields with
 *    the shared Zod schema first (no round trip for a typo), then calls the
 *    action itself. Calling it directly lets a failed request (offline, or
 *    a new deployment of the site) become the "failed" state, with the
 *    message still in the form, instead of an error page.
 *
 * States: idle, transmitting (waiting for the server), received, failed.
 */
export function ContactForm() {
  const [posted, formAction] = useActionState(sendMessage, initialContactState);
  const [state, setState] = useState<ContactState>(posted);
  const [errors, setErrors] = useState<FieldErrors>(
    posted.status === "invalid" ? posted.errors : {},
  );
  const [sending, startSending] = useTransition();

  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const openedAt = useRef<number | null>(null);
  const focusNext = useRef<FieldName | "heading" | null>(null);

  // When the form first appeared, for the minimum fill time. Next.js keeps
  // visited pages mounted and re-runs their effects when they show again,
  // so only the first run counts: someone who leaves to check a project
  // and comes back to press Send is not taken for a bot.
  useEffect(() => {
    openedAt.current ??= performance.now();
  }, []);

  // Moves focus once a render that asked for it is on screen.
  useEffect(() => {
    const target = focusNext.current;
    if (!target) return;
    focusNext.current = null;
    if (target === "heading") headingRef.current?.focus();
    else (formRef.current?.elements.namedItem(target) as HTMLElement)?.focus();
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Stops the browser's own post: this function sends the form instead.
    event.preventDefault();
    if (sending) return;

    const data = new FormData(event.currentTarget);
    const values = readContactForm(data);
    const result = validateContact(values);
    if (!result.success) {
      setErrors(result.errors);
      focusNext.current = firstInvalid(result.errors);
      return;
    }

    setErrors({});
    const elapsed = performance.now() - (openedAt.current ?? 0);
    data.set(trap.elapsed, String(Math.round(elapsed)));

    startSending(async () => {
      let next: ContactState;
      try {
        next = await sendMessage(initialContactState, data);
      } catch {
        // The request never completed.
        next = { status: "failed", values };
      }
      startSending(() => {
        setState(next);
        if (next.status === "invalid") {
          setErrors(next.errors);
          focusNext.current = firstInvalid(next.errors);
        }
        if (next.status === "received") focusNext.current = "heading";
      });
    });
  }

  // Errors appear on submit, then follow the fixes: one disappears as soon
  // as its field is valid, and is only replaced by a different one when
  // the visitor leaves the field (no new complaints mid-word).
  function recheck(event: SyntheticEvent<HTMLFormElement>, replace: boolean) {
    const field = (event.target as HTMLInputElement).name;
    if (!isFieldName(field) || !errors[field]) return;
    const result = validateContact(
      readContactForm(new FormData(event.currentTarget)),
    );
    const now = result.success ? undefined : result.errors[field];
    if (now && !replace) return;
    setErrors((current) => ({ ...current, [field]: now }));
  }

  // Ctrl+Enter (Cmd+Enter on a Mac) in the message sends the form.
  function handleMessageKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  // "Send another message" is a link to a blank form, so it works without
  // JavaScript too. With JavaScript, a plain click resets the form in place.
  function handleAgain(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    setState(initialContactState);
    setErrors({});
    focusNext.current = "name";
  }

  const phase: Phase = sending
    ? "transmitting"
    : state.status === "received" || state.status === "failed"
      ? state.status
      : "idle";
  const kept =
    state.status === "invalid" || state.status === "failed"
      ? state.values
      : undefined;
  const notice = sending
    ? copy.notice.sending
    : state.status === "failed"
      ? copy.notice.failed
      : firstInvalid(errors)
        ? copy.notice.invalid
        : "";

  return (
    <Frame
      shape={frameShape}
      className="px-5 pt-5 pb-8 sm:px-8 sm:pt-6 sm:pb-10"
    >
      {/* System voice: decoration that mirrors the state in-world. */}
      <p
        aria-hidden="true"
        className="inline-flex flex-wrap gap-x-[0.6em] type-label text-steel"
      >
        <span>[</span>
        <span>{copy.world}</span>
        <span>{"//"}</span>
        <span className={cn(phase === "failed" && "text-accent-bright")}>
          <DecodeText key={phase} text={copy.phases[phase]} />
        </span>
        <span>]</span>
      </p>

      {state.status === "received" ? (
        <div className="mt-8 animate-fade-in motion-safe:animate-swap-in">
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="type-heading focus:outline-hidden"
          >
            {copy.received.heading}
          </h2>
          <p className="mt-4 max-w-prose type-body [overflow-wrap:anywhere] text-steel">
            {copy.received.body(state.name, state.email)}
          </p>
          <ButtonLink
            href="/contact"
            variant="outline"
            className="mt-8"
            onClick={handleAgain}
          >
            {copy.received.again}
          </ButtonLink>
        </div>
      ) : (
        <form
          ref={formRef}
          action={formAction}
          onSubmit={handleSubmit}
          onChange={(event) => recheck(event, false)}
          onBlur={(event) => recheck(event, true)}
          noValidate
          aria-label={copy.name}
          className="mt-8 grid gap-6 sm:grid-cols-2"
        >
          <TextField
            id="contact-name"
            name="name"
            label={copy.fields.name}
            autoComplete="name"
            required
            defaultValue={kept?.name}
            error={errors.name}
          />
          <TextField
            id="contact-email"
            name="email"
            type="email"
            label={copy.fields.email}
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            defaultValue={kept?.email}
            error={errors.email}
          />
          <TextAreaField
            id="contact-message"
            name="message"
            label={copy.fields.message}
            required
            defaultValue={kept?.message}
            error={errors.message}
            onKeyDown={handleMessageKey}
            className="sm:col-span-2"
          />

          {/* The honeypot: hidden from people and screen readers alike. */}
          <div aria-hidden="true" className="sr-only">
            <label htmlFor="contact-website">Leave this field empty</label>
            <input
              id="contact-website"
              name={trap.honeypot}
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="sm:col-span-2">
            <Button
              type="submit"
              aria-disabled={sending || undefined}
              className="aria-disabled:cursor-progress"
            >
              {sending ? copy.sending : copy.submit}
            </Button>
            {/* Read aloud as it changes, so it stays in the page even when
                empty (it just takes no room). "Sending" is already on the
                button, so that notice is for screen readers only. */}
            <p
              role="status"
              className={cn(
                "mt-4 max-w-prose type-body empty:mt-0",
                state.status === "failed" && !sending
                  ? "text-accent-bright"
                  : "text-steel",
              )}
            >
              {notice && (
                <span className={cn(sending && "sr-only")}>{notice}</span>
              )}
              {state.status === "failed" && !sending && contact.email.href && (
                <>
                  {" "}
                  <a href={contact.email.href} className="text-bone">
                    {contact.email.value}
                  </a>
                </>
              )}
            </p>
          </div>
        </form>
      )}
    </Frame>
  );
}
