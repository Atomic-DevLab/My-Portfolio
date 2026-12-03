import type { NextConfig } from "next";
import { projectSlugs } from "./src/content/projects/slugs";

// Matches /work/<anything that is not a known slug>. `(?!...)` is a
// negative lookahead: the pattern fails for exactly the listed slugs.
const knownSlugs = projectSlugs.join("|");

const nextConfig: NextConfig = {
  // Unknown files go to the static 404 page. Rendered on demand instead,
  // they returned an empty page body that only drew in the browser (D16).
  // A rewrite is routing, not server code: nothing renders per request.
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: `/work/:slug((?!(?:${knownSlugs})$)[^/]+)`,
          destination: "/not-found",
        },
      ],
    };
  },
  // The vanilla site's URLs (tag vanilla-v0) may already be shared, so they
  // redirect permanently (308) to the new routes.
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/work.html", destination: "/work", permanent: true },
      { source: "/about.html", destination: "/about", permanent: true },
      { source: "/contact.html", destination: "/contact", permanent: true },
      {
        source: "/project.html",
        has: [{ type: "query", key: "id", value: "multithreaded-http-server" }],
        destination: "/work/nexus",
        permanent: true,
      },
      { source: "/project.html", destination: "/work", permanent: true },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
