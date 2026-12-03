import { Scene } from "@/components/motion/Scene";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <Scene>
      <h1 className="type-title">Contact</h1>
      <p className="mt-6 max-w-prose type-body">
        PLACEHOLDER: the contact form arrives in Phase 8.
      </p>
    </Scene>
  );
}
