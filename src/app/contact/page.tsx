import type { Metadata } from "next";
import { Fragment } from "react";
import { ContactForm } from "@/components/contact/ContactForm";
import { LocalTime } from "@/components/hud/LocalTime";
import { Reveal } from "@/components/motion/Reveal";
import { PageShell } from "@/components/page/PageShell";
import { contact } from "@/content/contact";
import { plates } from "@/content/pages";
import { site } from "@/content/site";
import { bootAt } from "@/lib/choreography";
import { pageMetadata } from "@/lib/metadata";
import { reveal } from "@/lib/motion";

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

/*
  Contact (D25, D42): the form is what the page is for, so it is on the
  first screen, under the title. Beside it hangs a chrome clock that shows
  the operator's local time, and under both stand the other channels.
*/
export default function ContactPage() {
  return (
    <PageShell
      path="/contact"
      plate={plates.contact}
      inside={
        <p className="stage-note type-micro" data-boot-flick style={bootAt(10)}>
          <span className="text-steel">{site.base}</span> <LocalTime />
        </p>
      }
      opening={<ContactForm />}
    >
      <section aria-labelledby="channels">
        <h2 id="channels" className="sr-only">
          {contact.channelsHeading}
        </h2>
        <dl className="trio">
          {contact.channels.map((channel, index) => (
            <Reveal key={channel.label} delay={index * reveal.stagger}>
              <div className="open-panel h-full">
                <dt className="type-micro text-steel">{channel.label}</dt>
                <dd className="mt-3 type-lead text-bone">
                  {channel.href ? (
                    <a href={channel.href}>{breakable(channel.value)}</a>
                  ) : (
                    channel.value
                  )}
                </dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </section>
    </PageShell>
  );
}
