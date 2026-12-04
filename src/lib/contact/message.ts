/*
  Server-side helpers for the contact form: the spam screen and the email
  itself. Pure functions, so the tests can check them without a network.
*/
import { trap, type ContactValues } from "./form";

/**
 * True when a submission looks automated (D5): the honeypot is filled in,
 * or the form was sent less than `trap.minFillMs` after it opened.
 *
 * Both checks lean toward letting a message through, because losing a real
 * message is worse than reading a spam one. A missing or unreadable time
 * (a browser without JavaScript) is not judged.
 */
export function looksAutomated(data: FormData): boolean {
  const honeypot = data.get(trap.honeypot);
  if (typeof honeypot === "string" && honeypot.trim() !== "") return true;

  const elapsed = data.get(trap.elapsed);
  if (typeof elapsed !== "string" || elapsed.trim() === "") return false;
  const ms = Number(elapsed);
  if (!Number.isFinite(ms) || ms < 0) return false;
  return ms < trap.minFillMs;
}

/**
 * The email the owner receives. Plain text, with the visitor's address as
 * Reply-To (set by the sender), so answering is just pressing Reply.
 *
 * It depends only on the values, never on the time: the same message gives
 * the same email, which lets a retry be recognized as a duplicate.
 */
export function composeEmail(values: ContactValues): {
  subject: string;
  text: string;
} {
  return {
    subject: `Portfolio message from ${values.name}`,
    text: [
      values.message,
      "",
      "--",
      `From: ${values.name} <${values.email}>`,
      "Sent with the contact form on your portfolio. Reply to answer directly.",
    ].join("\n"),
  };
}
