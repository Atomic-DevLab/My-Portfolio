import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { Scene } from "@/components/motion/Scene";
import { contact } from "@/content/contact";

export const metadata: Metadata = {
  title: "Contact",
  description: contact.lead,
};

const channels = [contact.email, ...contact.profiles];

export default function ContactPage() {
  return (
    <Scene>
      <h1 className="type-title">Contact</h1>
      <p className="mt-6 max-w-prose type-lead text-steel">{contact.lead}</p>

      <div className="mt-12 grid gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>

        <section
          aria-labelledby="channels"
          className="lg:col-span-4 lg:col-start-9"
        >
          <h2 id="channels" className="type-subheading">
            {contact.channelsHeading}
          </h2>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {channels.map((channel) => (
              <li key={channel.label} className="grid gap-1 py-4">
                <span className="type-label text-steel">{channel.label}</span>
                {channel.href ? (
                  <a href={channel.href} className="type-body wrap-anywhere">
                    {channel.value}
                  </a>
                ) : (
                  <span className="type-body text-steel">{channel.value}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Scene>
  );
}
