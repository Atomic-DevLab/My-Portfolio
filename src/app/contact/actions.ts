"use server";

import { deliver } from "@/lib/contact/deliver";
import {
  readContactForm,
  validateContact,
  type ContactState,
} from "@/lib/contact/form";
import { looksAutomated } from "@/lib/contact/message";

/**
 * The contact form's Server Action (D5, D25): the one piece of this site's
 * server code that runs per request.
 *
 * A Server Action is a function that runs on the server but can be passed
 * to a form in the browser. Next.js gives it a hidden endpoint, and the
 * form posts to it, with or without JavaScript. Anyone can post to that
 * endpoint directly, so every input is checked again here.
 *
 * It never throws: every outcome becomes a state the form can show.
 */
export async function sendMessage(
  _previous: ContactState,
  data: FormData,
): Promise<ContactState> {
  const values = readContactForm(data);
  const result = validateContact(values);
  if (!result.success) {
    return { status: "invalid", values, errors: result.errors };
  }

  const { name, email } = result.data;
  if (looksAutomated(data)) {
    // A bot is shown the same success as a person, so it learns nothing.
    console.info("[contact] Dropped a submission that looked automated.");
    return { status: "received", name, email };
  }

  const delivery = await deliver(result.data);
  if (delivery === "failed") return { status: "failed", values };
  return { status: "received", name, email };
}
