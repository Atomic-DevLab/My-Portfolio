import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/page/PageShell";
import { Archive, ArchiveView } from "@/components/project/Archive";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Work",
  description: site.workIntro,
};

const count = String(projects.length).padStart(2, "0");

export default function WorkPage() {
  return (
    <PageShell
      backdrop="Archive"
      plate={{
        label: ["Archive", `${count} files`],
        title: "Work",
        number: "001",
        lead: site.workIntro,
      }}
      cta={{
        href: "/contact",
        label: "Start a conversation",
        prompt: "Looking for something these files don't show? Ask me.",
      }}
    >
      {/*
        Archive reads the filter from the URL, which only exists in the
        browser. The fallback is the full, unfiltered archive, so the
        static HTML already lists every file.
      */}
      <Suspense fallback={<ArchiveView projects={projects} active="all" />}>
        <Archive projects={projects} />
      </Suspense>
    </PageShell>
  );
}
