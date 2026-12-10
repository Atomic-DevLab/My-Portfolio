import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

/**
 * Crawlers may read every page; the component lab is kept out (it is a
 * 404 in production anyway). Vercel already marks preview deployments
 * noindex, so only production is indexed.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/lab" },
    sitemap: new URL("/sitemap.xml", siteUrl()).toString(),
  };
}
