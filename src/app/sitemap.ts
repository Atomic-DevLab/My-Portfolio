import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { siteUrl } from "@/lib/site-url";

/**
 * Every page search engines should know about, from content: a new
 * project's file is listed as soon as it is added. Built ahead of time.
 * No dates: the build's own date would claim every page changed on every
 * deploy, which search engines learn to ignore.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const paths = [
    "/",
    "/work",
    "/about",
    "/contact",
    ...projects.map((project) => `/work/${project.slug}`),
  ];
  return paths.map((path) => ({ url: new URL(path, base).toString() }));
}
