/*
  Delivers a contact message as an email through Resend (D5, D25).

  Resend's API is one HTTPS request, so this calls it with fetch instead of
  installing Resend's SDK, which would add two packages this site does not
  use (inbound mail parsing and webhooks).

  Secrets come from environment variables, never from the code:
  - RESEND_API_KEY      the API key from resend.com
  - CONTACT_TO_EMAIL    the inbox that receives messages
  - CONTACT_FROM_EMAIL  optional sender; defaults to Resend's test sender,
                        which can only deliver to the Resend account's own
                        address until a domain is verified
  Locally they live in .env.local (git-ignored); on Vercel, in the project's
  Environment Variables.
*/
import "server-only";
import { createHash } from "node:crypto";
import type { ContactValues } from "./form";
import { composeEmail } from "./message";

const ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_FROM = "Portfolio contact form <onboarding@resend.dev>";
const TIMEOUT_MS = 10_000;

/**
 * - sent:   Resend accepted the email.
 * - logged: not configured on this computer, so the message was printed to
 *           the server's terminal instead. Local development only.
 * - failed: not sent. The visitor sees the failed state and the direct
 *           email address.
 */
export type Delivery = "sent" | "logged" | "failed";

export async function deliver(values: ContactValues): Promise<Delivery> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const email = composeEmail(values);

  if (!key || !to) {
    // On Vercel (preview or production) a missing secret is a real failure,
    // and the visitor must be told. Locally, printing the message lets the
    // form be tried without sending anything.
    if (process.env.VERCEL) {
      console.error(
        "[contact] Not sent: RESEND_API_KEY or CONTACT_TO_EMAIL is not set.",
      );
      return "failed";
    }
    console.info(
      `[contact] Not sent: RESEND_API_KEY or CONTACT_TO_EMAIL is not set, so the message is printed here instead.\n${email.subject}\n\n${email.text}\n`,
    );
    return "logged";
  }

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        // The same message sent twice within a day (a retry after a dropped
        // connection, say) is delivered once.
        "Idempotency-Key": createHash("sha256")
          .update(JSON.stringify(values))
          .digest("hex"),
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
        to: [to],
        reply_to: values.email,
        subject: email.subject,
        text: email.text,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.ok) return "sent";
    // Resend explains the refusal in the body (a bad key, an unverified
    // sender). It never contains the message itself.
    console.error(
      `[contact] Resend refused the message: ${response.status} ${await response.text()}`,
    );
    return "failed";
  } catch (error) {
    console.error("[contact] Could not reach Resend:", error);
    return "failed";
  }
}
