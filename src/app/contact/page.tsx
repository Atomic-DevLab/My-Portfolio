import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { PageShell } from "@/components/page/PageShell";
import { SectionBar } from "@/components/page/SectionBar";
import { DataRows } from "@/components/panels/DataRows";
import { Panel } from "@/components/panels/Panel";
import { LocalTime } from "@/components/hud/LocalTime";
import { contact } from "@/content/contact";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: contact.lead,
};

export default function ContactPage() {
  return (
    <PageShell
      backdrop="Comms"
      plate={{
        label: ["Comms", site.base, site.timeZoneLabel],
        title: "Contact",
        number: "003",
        lead: contact.lead,
      }}
    >
      <div className="grid grid-cols-1 items-start gap-section lg:grid-cols-12 lg:gap-x-12">
        <section aria-labelledby="send-a-message" className="lg:col-span-7">
          <SectionBar
            index="01"
            id="send-a-message"
            title={contact.form.name}
          />
          <ContactForm className="mt-block" />
        </section>

        <section aria-labelledby="channels" className="lg:col-span-5">
          <SectionBar
            index="02"
            id="channels"
            title={contact.channelsHeading}
          />
          <Panel corner="dots" tick="right" className="mt-block">
            <DataRows
              rows={[
                ...contact.channels.map(
                  (channel) =>
                    [
                      channel.label,
                      channel.href ? (
                        <a
                          key={channel.label}
                          href={channel.href}
                          className="wrap-anywhere"
                        >
                          {channel.value}
                        </a>
                      ) : (
                        channel.value
                      ),
                    ] as const,
                ),
                ["Local time", <LocalTime key="time" />] as const,
              ]}
            />
          </Panel>
        </section>
      </div>
    </PageShell>
  );
}
