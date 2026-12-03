import { Scene } from "@/components/motion/Scene";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Archive, ArchiveView } from "@/components/project/Archive";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Work",
  description: site.workIntro,
};

export default function WorkPage() {
  return (
    <Scene>
      <h1 className="type-title">Work</h1>
      <p className="mt-6 max-w-prose type-lead text-steel">{site.workIntro}</p>
      {/*
        Archive reads the filter from the URL, which only exists in the
        browser. The fallback is the full, unfiltered archive, so the
        static HTML already lists every file.
      */}
      <Suspense fallback={<ArchiveView projects={projects} active="all" />}>
        <Archive projects={projects} />
      </Suspense>
    </Scene>
  );
}
