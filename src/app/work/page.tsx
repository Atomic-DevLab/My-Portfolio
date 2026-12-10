import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/page/PageShell";
import { Archive, ArchiveView } from "@/components/project/Archive";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { plates } from "@/content/pages";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: plates.work.title,
  description: site.workIntro,
  path: "/work",
});

export default function WorkPage() {
  return (
    <PageShell
      backdrop="Archive"
      plate={plates.work}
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
