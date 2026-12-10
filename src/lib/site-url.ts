/**
 * The site's public address, for metadata that must be absolute: share
 * images, canonical links, the sitemap and robots. Every page is built
 * ahead of time, so this runs at build time, where Vercel provides the
 * deployment's addresses: a production build uses the production domain,
 * a preview its branch address, and a local build localhost. No address
 * is written into the code, so a custom domain later needs no change.
 */
export function siteUrl(): URL {
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const preview = process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL;
  if (process.env.VERCEL_ENV === "production" && production) {
    return new URL(`https://${production}`);
  }
  if (preview) return new URL(`https://${preview}`);
  return new URL(`http://localhost:${process.env.PORT ?? 3000}`);
}
