import type { Metadata } from "next";
import { Fragment } from "react";
import { ContactForm } from "@/components/contact/ContactForm";
import { PageShell } from "@/components/page/PageShell";
import { SectionBar } from "@/components/page/SectionBar";
import { DataRows } from "@/components/panels/DataRows";
import { Panel } from "@/components/panels/Panel";
import { LocalTime } from "@/components/hud/LocalTime";
import { contact } from "@/content/contact";
import { bootAt } from "@/lib/choreography";
import { plates } from "@/content/pages";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: plates.contact.title,
  description: contact.lead,
  path: "/contact",
});

/** An address, which may only break after a slash. */
const breakable = (address: string) =>
  address.split("/").map((part, index) => (
    <Fragment key={part}>
      {index > 0 && (
        <>
          /<wbr />
        </>
      )}
      <span className="whitespace-nowrap">{part}</span>
    </Fragment>
  ));

export default function ContactPage() {
  return (
    <PageShell path="/contact" plate={plates.contact}>
      <div className="grid grid-cols-1 items-start gap-section lg:grid-cols-12 lg:gap-x-12">
        <section
          aria-labelledby="send-a-message"
          data-form-plane="left"
          className="lg:col-span-7"
        >
          <SectionBar
            compact
            index="01"
            id="send-a-message"
            title={contact.form.name}
          />
          <div data-boot-flick style={bootAt(2)}>
            <ContactForm className="mt-stack" />
          </div>
        </section>

        <section
          aria-labelledby="channels"
          data-form-plane="right"
          className="lg:col-span-5"
        >
          <SectionBar
            compact
            index="02"
            id="channels"
            title={contact.channelsHeading}
          />
          <Panel
            data-boot-frame
            corner="dots"
            tick="right"
            className="mt-stack"
          >
            <DataRows
              bootFrom={2}
              rows={[
                ...contact.channels.map(
                  (channel) =>
                    [
                      channel.label,
                      channel.href ? (
                        <a key={channel.label} href={channel.href}>
                          {breakable(channel.value)}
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
