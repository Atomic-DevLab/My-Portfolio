import { describe, expect, it } from "vitest";
import {
  limits,
  readContactForm,
  validateContact,
  type ContactValues,
} from "./form";

const valid: ContactValues = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  message: "I'd like to talk about a brand identity project.",
};

const errorsFor = (values: Partial<ContactValues>) => {
  const result = validateContact({ ...valid, ...values });
  return result.success ? {} : result.errors;
};

describe("validateContact", () => {
  it("accepts a complete message", () => {
    expect(validateContact(valid)).toEqual({ success: true, data: valid });
  });

  it("cleans the values it accepts", () => {
    const result = validateContact({
      name: "  Ada \n  Lovelace ",
      email: "  ada@example.com ",
      message: "\r\n  Line one\r\nLine two  \n",
    });
    expect(result).toEqual({
      success: true,
      data: {
        name: "Ada Lovelace",
        email: "ada@example.com",
        message: "Line one\nLine two",
      },
    });
  });

  it("reports every empty field, one clear message each", () => {
    expect(errorsFor({ name: "", email: " ", message: "" })).toEqual({
      name: "Enter your name.",
      email: "Enter your email address, so I can reply.",
      message: "Write your message.",
    });
  });

  it("rejects an address without a domain", () => {
    for (const email of ["ada", "ada@", "ada@example", "@example.com"]) {
      expect(errorsFor({ email }).email).toBe(
        "Enter a full email address, like name@example.com.",
      );
    }
  });

  it("asks for a little more than a word or two", () => {
    expect(errorsFor({ message: "Hi there" }).message).toBe(
      "Write a little more: at least 10 characters.",
    );
    expect(errorsFor({ message: "x".repeat(limits.messageMin) })).toEqual({});
  });

  it("holds each field to its limit", () => {
    expect(errorsFor({ name: "x".repeat(limits.name) })).toEqual({});
    expect(errorsFor({ name: "x".repeat(limits.name + 1) }).name).toBe(
      "Use 100 characters or fewer.",
    );
    expect(errorsFor({ message: "x".repeat(limits.message) })).toEqual({});
    expect(errorsFor({ message: "x".repeat(limits.message + 1) }).message).toBe(
      "Shorten your message to 5,000 characters or fewer.",
    );
    const long = `${"x".repeat(limits.email)}@example.com`;
    expect(errorsFor({ email: long }).email).toBe(
      "This email address is too long.",
    );
  });

  it("counts a Windows line break as one character", () => {
    // 5,000 characters typed, sent by the browser with \r\n line breaks.
    const lines = "x".repeat(99) + "\n";
    const typed = lines.repeat(limits.message / lines.length);
    expect(typed).toHaveLength(limits.message);
    const sent = typed.replace(/\n/g, "\r\n");
    expect(errorsFor({ message: `${sent}end` }).message).toBeDefined();
    expect(errorsFor({ message: sent })).toEqual({});
  });
});

describe("readContactForm", () => {
  it("reads the three fields and treats a missing one as empty", () => {
    const data = new FormData();
    data.set("name", "Ada");
    data.set("message", "Hello there, Ada here.");
    expect(readContactForm(data)).toEqual({
      name: "Ada",
      email: "",
      message: "Hello there, Ada here.",
    });
  });

  it("ignores a file posted in place of text", () => {
    const data = new FormData();
    data.set("name", new Blob(["Ada"]), "name.txt");
    expect(readContactForm(data).name).toBe("");
  });
});
