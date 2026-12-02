import type { Metadata } from "next";
import { about } from "@/content/about";

export const metadata: Metadata = {
  title: "About",
  description: about.lead,
};

export default function AboutPage() {
  return (
    <>
      <h1 className="type-title">About</h1>
      <p className="mt-8 max-w-prose type-lead">{about.lead}</p>
      <p className="mt-4 max-w-prose type-body text-steel">{about.intro}</p>

      <div className="mt-20 space-y-16">
        {about.sections.map((section) => (
          <section
            key={section.heading}
            className="grid gap-6 border-t border-line pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12"
          >
            <h2 className="type-heading">{section.heading}</h2>
            <div className="max-w-prose space-y-4">
              {section.body.map((paragraph) => (
                <p key={paragraph} className="type-body">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
