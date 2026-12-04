// The contact page's words (D25, D26). The validation messages live with
// the rules in src/lib/contact/form.ts.
import { site } from "./site";

export type Channel = {
  label: string;
  /** What the visitor reads, e.g. the address itself. */
  value: string;
  href?: string;
};

export const contact = {
  lead: "Hiring, a project, or a question about my work? Send me a message and I'll reply by email.",

  channelsHeading: "Other channels",
  // D26: the owner's public channels. Email is the form itself.
  channels: [
    { label: "GitHub", value: site.github.label, href: site.github.href },
    { label: "Base", value: `${site.base} (${site.timeZoneLabel}, UTC+5)` },
    { label: "Replies", value: "By email, to the address you give" },
  ] satisfies Channel[] as Channel[],

  form: {
    name: "Send a message",
    fields: { name: "Name", email: "Email", message: "Message" },
    submit: "Send message",
    sending: "Sending",
    // Operator voice, read aloud by screen readers as they change.
    notice: {
      sending: "Sending your message…",
      invalid: "Check the marked fields.",
      failed:
        "Your message was not sent. Check your connection and try again in a moment.",
    },
    received: {
      heading: "Message sent",
      body: (name: string, email: string) =>
        `Thanks, ${name}. I'll reply to ${email}.`,
      again: "Send another message",
    },
    // System voice: the panel's label, `[ COMMS // CHANNEL OPEN ]`, which
    // follows the form's state. Decoration only (hidden from screen
    // readers): the notices above say the same in plain words.
    world: "Comms",
    phases: {
      idle: "Channel open",
      transmitting: "Transmitting",
      received: "Received",
      failed: "Not sent",
    },
  },
} as const;
