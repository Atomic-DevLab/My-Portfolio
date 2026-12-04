/*
  The contact form's rules, shared by the browser and the server (D5, D25).

  The same Zod schema runs in both places:
  - in the browser, so a visitor sees a mistake at once, with no round trip;
  - on the server, because anyone can post to a Server Action without the
    page (a script, a bot, a browser without JavaScript). The server never
    trusts the browser's check.

  `zod/mini` is Zod's small build: the same validation engine, with checks
  passed as a list instead of chained methods, so far less of it ships to
  the browser.
*/
import * as z from "zod/mini";

/** Field limits, in characters. */
export const limits = {
  name: 100,
  /** The longest address email standards allow. */
  email: 254,
  messageMin: 10,
  message: 5000,
} as const;

export const fieldNames = ["name", "email", "message"] as const;
export type FieldName = (typeof fieldNames)[number];
export type ContactValues = Record<FieldName, string>;
export type FieldErrors = Partial<Record<FieldName, string>>;

/**
 * Anti-spam inputs (D5). The honeypot is a field people never see, so only
 * a bot fills it in. `elapsed` is how long the form was open before the
 * submit, in ms; the browser adds it, so it is missing without JavaScript.
 */
export const trap = {
  honeypot: "website",
  elapsed: "elapsed",
  minFillMs: 3000,
} as const;

const count = (value: number) => value.toLocaleString("en-US");

// `abort` stops a field's later checks once this one fails, so each field
// reports one clear problem at a time.
export const contactSchema = z.object({
  name: z.string().check(
    // One line of plain text: collapses line breaks and runs of spaces.
    z.overwrite((value) => value.replace(/\s+/g, " ").trim()),
    z.minLength(1, { error: "Enter your name.", abort: true }),
    z.maxLength(limits.name, `Use ${count(limits.name)} characters or fewer.`),
  ),
  email: z.string().check(
    z.trim(),
    z.minLength(1, {
      error: "Enter your email address, so I can reply.",
      abort: true,
    }),
    z.maxLength(limits.email, {
      error: "This email address is too long.",
      abort: true,
    }),
    z.regex(
      z.regexes.email,
      "Enter a full email address, like name@example.com.",
    ),
  ),
  message: z.string().check(
    // Browsers send line breaks as \r\n; count each one as one character.
    z.overwrite((value) => value.replace(/\r\n?/g, "\n").trim()),
    z.minLength(1, { error: "Write your message.", abort: true }),
    z.minLength(limits.messageMin, {
      error: `Write a little more: at least ${count(limits.messageMin)} characters.`,
      abort: true,
    }),
    z.maxLength(
      limits.message,
      `Shorten your message to ${count(limits.message)} characters or fewer.`,
    ),
  ),
});

export function isFieldName(value: unknown): value is FieldName {
  return fieldNames.includes(value as FieldName);
}

/** The three fields from a submitted form. A missing field reads as "". */
export function readContactForm(data: FormData): ContactValues {
  const text = (name: FieldName) => {
    const value = data.get(name);
    return typeof value === "string" ? value : "";
  };
  return { name: text("name"), email: text("email"), message: text("message") };
}

export type Validation =
  | { success: true; data: ContactValues }
  | { success: false; errors: FieldErrors };

/** Checks the fields. On success, `data` holds the cleaned-up values. */
export function validateContact(values: ContactValues): Validation {
  const result = contactSchema.safeParse(values);
  if (result.success) return { success: true, data: result.data };

  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (isFieldName(field)) errors[field] ??= issue.message;
  }
  return { success: false, errors };
}

/**
 * What the form shows. The server returns one of these; the browser adds
 * the "transmitting" state itself while it waits.
 * - idle: a blank form.
 * - invalid: the fields to fix, with what was typed, so nothing is lost.
 * - received: the message was accepted.
 * - failed: it was not sent; what was typed is kept for another try.
 */
export type ContactState =
  | { status: "idle" }
  | { status: "invalid"; values: ContactValues; errors: FieldErrors }
  | { status: "received"; name: string; email: string }
  | { status: "failed"; values: ContactValues };

export const initialContactState: ContactState = { status: "idle" };
