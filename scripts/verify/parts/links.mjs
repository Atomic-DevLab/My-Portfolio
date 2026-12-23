// Where links and addresses lead: the marked section, the archive's
// filter, old addresses and unknown ones.
import { BASE, LAYOUTS, resize } from "../common.mjs";

export async function links({ check, open }) {
  const page = await open();
  await resize(page, LAYOUTS[1536]);
  const current = () =>
    page.eval(
      `document.querySelector('nav[aria-label="Main"] a[href="/work"]').getAttribute("aria-current")`,
    );
  await page.goto(BASE + "/work", 500);
  check('Work is aria-current="page" on /work', (await current()) === "page");
  await page.goto(BASE + "/work/nexus", 500);
  check('Work is aria-current="true" on a file', (await current()) === "true");

  await page.goto(BASE + "/work?type=software", 700);
  const filtered = await page.eval(`({
    files: document.querySelectorAll("main .browser > li").length,
    shown: document.querySelectorAll("main .browser > li[data-on]").length,
    current: document.querySelector('[aria-label="Filter by category"] [aria-current="true"]')?.textContent.trim(),
  })`);
  check(
    "?type=software shows only software files, one of them open",
    filtered.files === 2 &&
      filtered.shown === 1 &&
      filtered.current === "Software",
    JSON.stringify(filtered),
  );

  // Old vanilla URLs redirect permanently.
  for (const [from, to] of [
    ["/index.html", "/"],
    ["/work.html", "/work"],
    ["/about.html", "/about"],
    ["/project.html?id=multithreaded-http-server", "/work/nexus"],
  ]) {
    const response = await fetch(BASE + from, { redirect: "manual" });
    const location = new URL(response.headers.get("location") ?? "", BASE)
      .pathname;
    check(
      `${from} redirects to ${to}`,
      response.status === 308 && location === to,
      `${response.status} ${location}`,
    );
  }

  // Unknown addresses get a real 404 whose page is in the HTML itself,
  // not drawn later by JavaScript (D16, fixed in Phase 7).
  for (const path of ["/work/fake", "/work/nexus-2", "/nope"]) {
    const response = await fetch(BASE + path);
    const heading = /<h1[^>]*>(.*?)<\/h1>/s.exec(await response.text())?.[1];
    const words = heading?.replace(/<[^>]*>/g, "").trim();
    check(
      `${path} is a 404 with its heading in the HTML`,
      response.status === 404 && words === "Page not found",
      `${response.status} ${words}`,
    );
  }

  // What a link to a page shows where it is shared.
  for (const path of ["/", "/work", "/about", "/contact", "/work/nexus"]) {
    const html = await (await fetch(BASE + path)).text();
    const address = /property="og:image" content="([^"]+)"/.exec(html)?.[1];
    const image = address
      ? await fetch(BASE + new URL(address).pathname + new URL(address).search)
      : null;
    const size = image ? (await image.arrayBuffer()).byteLength : 0;
    check(
      `${path} has a share image`,
      image?.status === 200 &&
        image.headers.get("content-type") === "image/png" &&
        size < 600_000,
      `${image?.status}, ${Math.round(size / 1024)} KB`,
    );
    // Drawn at build time: only then does a cache have it on the first ask.
    check(
      `${path} has its share image built ahead`,
      ["x-nextjs-cache", "x-vercel-cache"].some((name) =>
        /HIT|PRERENDER/.test(image?.headers.get(name) ?? ""),
      ),
    );
  }
}
