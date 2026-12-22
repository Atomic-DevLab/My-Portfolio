import { about } from "./about";
import { contact } from "./contact";
import { categories, projects } from "./projects";
import { site } from "./site";
import type { SpaceContent } from "@/components/space/screens";

/*
  What the screens floating behind the pages say (src/components/space).
  All of it is picked from the content files, so they can never disagree
  with the pages. The root layout passes it to the browser, so it holds
  only what is drawn.
*/

const sample = (slug: string) => {
  const cover = projects.find((project) => project.slug === slug)?.cover;
  return cover?.kind === "code" ? cover.sample.code : "";
};

export const spaceContent: SpaceContent = {
  serial: "MA-000",
  base: site.base,
  zone: site.timeZoneLabel,
  offset: 5,
  year: site.established,
  files: projects.map((project) => ({
    slug: project.slug,
    id: project.fileId,
    title: project.title,
    kind: categories[project.category],
    year: project.year,
    tools: project.tools,
  })),
  log: about.log,
  http: sample("nexus"),
  source: sample("the-dossier"),
  // The parts Nexus was built from, as its file lists them ("How I built
  // it" in projects/nexus).
  layers: {
    way: ["TCP socket", "HTTP parser", "Thread pool"],
    serves: ["Static files", "REST API", "File cache", "Request log"],
  },
  channels: contact.channels.map(({ label, value }) => ({ label, value })),
};
