// The contact page's words (D25). The validation messages live with the
// rules in src/lib/contact/form.ts.

export type Channel = {
  label: string;
  /** What the visitor reads, e.g. the address itself. */
  value: string;
  /** Leave it out while the value is a placeholder: no link is drawn. */
  href?: string;
};

export const contact = {
  lead: "Hiring, a project, or a question about my work? Send me a message and I'll reply by email.",

  // PLACEHOLDER: the owner's public email address and profiles. Add `href`
  // with each real value, e.g. "mailto:name@example.com".
  email: {
    label: "Email",
    value: "PLACEHOLDER: your public email address",
  } satisfies Channel as Channel,
  profiles: [
    { label: "GitHub", value: "PLACEHOLDER: your GitHub profile" },
    { label: "LinkedIn", value: "PLACEHOLDER: your LinkedIn profile" },
  ] satisfies Channel[] as Channel[],
  channelsHeading: "Other ways to reach me",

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
        "Your message was not sent. Check your connection and try again, or email me directly.",
    },
    received: {
      heading: "Message sent",
      body: (name: string, email: string) =>
        `Thanks, ${name}. I'll reply to ${email}.`,
      again: "Send another message",
    },
    // System voice: the frame's label, `[ COMMS // CHANNEL OPEN ]`, which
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
