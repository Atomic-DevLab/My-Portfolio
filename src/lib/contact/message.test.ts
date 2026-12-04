import { describe, expect, it } from "vitest";
import { trap } from "./form";
import { composeEmail, looksAutomated } from "./message";

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
};

describe("looksAutomated", () => {
  it("lets a person through", () => {
    expect(looksAutomated(form({ [trap.elapsed]: "45000" }))).toBe(false);
  });

  it("catches a filled-in honeypot", () => {
    expect(
      looksAutomated(
        form({ [trap.honeypot]: "https://spam.example", elapsed: "45000" }),
      ),
    ).toBe(true);
  });

  it("catches a form sent faster than a person can type", () => {
    expect(looksAutomated(form({ [trap.elapsed]: "800" }))).toBe(true);
    expect(
      looksAutomated(form({ [trap.elapsed]: String(trap.minFillMs) })),
    ).toBe(false);
  });

  it("does not judge a form sent without JavaScript", () => {
    expect(looksAutomated(form({}))).toBe(false);
    expect(looksAutomated(form({ [trap.honeypot]: "  " }))).toBe(false);
  });

  it("does not judge an unreadable time", () => {
    for (const elapsed of ["", "soon", "-5", "Infinity"]) {
      expect(looksAutomated(form({ [trap.elapsed]: elapsed }))).toBe(false);
    }
  });
});

describe("composeEmail", () => {
  const values = {
    name: "Ada Lovelace",
    email: "ada@example.com",
    message: "Line one\nLine two",
  };

  it("names the sender in the subject and signs off with their address", () => {
    const email = composeEmail(values);
    expect(email.subject).toBe("Portfolio message from Ada Lovelace");
    expect(email.text.startsWith("Line one\nLine two\n")).toBe(true);
    expect(email.text).toContain("From: Ada Lovelace <ada@example.com>");
  });

  it("depends only on the message, so a retry is the same email", () => {
    expect(composeEmail(values)).toEqual(composeEmail({ ...values }));
  });
});
