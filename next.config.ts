import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
