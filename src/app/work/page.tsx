import type { Metadata } from "next";
import { PageShell } from "@/components/page/PageShell";
import { Archive } from "@/components/project/Archive";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { plates } from "@/content/pages";
import { pageMetadata } from "@/lib/metadata";
import { fitTitle } from "@/lib/type-fit";

export const metadata: Metadata = pageMetadata({
  title: plates.work.title,
  description: site.workIntro,
  path: "/work",
});

const files = projects.map((project) => ({
  ...project,
  fitted: fitTitle(project.title, "plain"),
}));

export default function WorkPage() {
  return (
    <PageShell
      path="/work"
      plate={plates.work}
      cta={{
        href: "/contact",
        label: "Start a conversation",
        prompt: "Looking for something these files don't show? Ask me.",
      }}
    >
      <Archive projects={files} />
    </PageShell>
  );
}
