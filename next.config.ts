import { execSync } from "node:child_process";
import type { NextConfig } from "next";
import { projectSlugs } from "./src/content/projects/slugs";

// Matches /work/<anything that is not a known slug>. `(?!...)` is a
// negative lookahead: the pattern fails for exactly the listed slugs.
// The Work page's own share image is served at /work/opengraph-image, so
// that name is known too.
const knownSlugs = [...projectSlugs, "opengraph-image"].join("|");

// The commit this build comes from, for the footer's build readout (D26).
// Vercel provides it; locally, git does. Read once, at build time.
function buildCommit() {
  const fromVercel = process.env.VERCEL_GIT_COMMIT_SHA;
  if (fromVercel) return fromVercel.slice(0, 7);
  try {
    return execSync("git rev-parse --short=7 HEAD", {
      encoding: "utf8",
    }).trim();
  } catch {
    return "local";
  }
}

const nextConfig: NextConfig = {
  // Inlined into the pages at build time, so they stay fully static.
  env: {
    BUILD_VERSION: process.env.npm_package_version ?? "dev",
    BUILD_COMMIT: buildCommit(),
    // "1" only while a film is made (src/components/space/film.ts).
    FILM: process.env.FILM ?? "",
  },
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
      // The space's artwork is already sized and compressed: load it as a
      // plain file (its import is the file's address).
      "*.avif": { type: "asset" },
    },
  },
};

export default nextConfig;
