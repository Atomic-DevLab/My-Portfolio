import type { Metadata } from "next";
import Link from "next/link";
import { projects } from "@/content/projects";

export const metadata: Metadata = { title: "Work" };

export default function WorkPage() {
  return (
    <>
      <h1 className="text-3xl font-bold uppercase">Work</h1>
      <ul className="mt-6 space-y-2">
        {projects.map((project) => (
          <li key={project.slug}>
            <Link href={`/work/${project.slug}`}>{project.title}</Link>
          </li>
        ))}
      </ul>
    </>
  );
}
