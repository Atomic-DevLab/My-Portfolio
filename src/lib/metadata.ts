import type { Metadata } from "next";
import { site } from "@/content/site";

/** The title a page has when it sets none: Home's. */
export const defaultTitle = `${site.name} | ${site.role}`;

/**
 * A page's metadata, with the tags that social networks and messaging
 * apps read when the page is shared (Open Graph, and X's card). Next.js
 * replaces a parent's `openGraph` as a whole when a page sets its own, so
 * every page gets the full set here. The share image itself comes from
 * the page's opengraph-image.tsx, which Next.js adds on its own.
 *
 * `title` is the page's own (the layout adds " | name"); Home passes none
 * and keeps the default title. `path` is the page's address on the site.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title?: string;
  description: string;
  path: string;
}): Metadata {
  const shareTitle = title ? `${title} | ${site.name}` : defaultTitle;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_US",
      title: shareTitle,
      description,
      url: path,
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
    },
  };
}
