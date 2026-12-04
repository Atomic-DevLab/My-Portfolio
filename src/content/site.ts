// The one place the site's identity lives (CLAUDE.md: name strings live only here).
export const site = {
  name: "Muhammad Abdullah",
  shortName: "M.ABDULLAH",
  // D10: the working role line.
  role: "Design Engineer",
  // D26: shown in the footer and the ID cards, with the live local time.
  base: "Pakistan",
  timeZone: "Asia/Karachi",
  timeZoneLabel: "PKT",
  github: {
    label: "github.com/Devs-Gentleman",
    href: "https://github.com/Devs-Gentleman",
  },
  // Copy from the vanilla home page (tag vanilla-v0), written by the owner.
  tagline: "Building software. Designing experiences. Exploring possibilities.",
  intro:
    "I'm Muhammad Abdullah, a Computer Science student and developer interested in the intersection of technology, creativity, and problem-solving. From building software and exploring how systems work to experimenting with visual design and interactive web experiences, I enjoy turning ideas into something tangible.",
  description:
    "Computer Science student and developer working at the intersection of technology, creativity, and problem-solving.",
  // Copy from the vanilla Work page.
  workIntro:
    "Projects built through curiosity and hands-on exploration: brand identities, software, systems, and problem-solving. More projects will be added over time.",
  established: 2026,
  // `world` is the in-world name from the glossary (docs/PLAN.md section 2.3).
  nav: [
    { href: "/work", label: "Work", world: "Archive" },
    { href: "/about", label: "About", world: "Operator profile" },
    { href: "/contact", label: "Contact", world: "Comms" },
  ],
} as const;

/** The build this page came from (next.config.ts), shown in the footer. */
export const build = {
  version: process.env.BUILD_VERSION ?? "dev",
  commit: process.env.BUILD_COMMIT ?? "local",
};
