import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <h1 className="text-3xl font-bold uppercase">Contact</h1>
      <p className="mt-6 max-w-prose">
        PLACEHOLDER: the contact form arrives in Phase 8.
      </p>
    </>
  );
}
