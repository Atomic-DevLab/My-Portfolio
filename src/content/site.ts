// The one place the site's identity lives (CLAUDE.md: name strings live only here).
export const site = {
  name: "Muhammad Abdullah",
  shortName: "M.ABDULLAH",
  // D10: working role line, waiting for the owner to confirm.
  role: "Design Engineer",
  description:
    "PLACEHOLDER: one-line pitch about the brand identities and software I build.",
  established: 2026,
  // `world` is the in-world name from the glossary (docs/PLAN.md section 2.3).
  nav: [
    { href: "/work", label: "Work", world: "Archive" },
    { href: "/about", label: "About", world: "Operator profile" },
    { href: "/contact", label: "Contact", world: "Comms" },
  ],
} as const;

/** The in-world sector a route belongs to, for the HUD readouts. */
export function sectorFor(pathname: string) {
  if (pathname === "/") return "Cover";
  if (pathname === "/work") return "Archive";
  if (pathname.startsWith("/work/")) return "File";
  if (pathname === "/about") return "Operator";
  if (pathname === "/contact") return "Comms";
  if (pathname === "/lab") return "Lab";
  return "Unknown";
}
