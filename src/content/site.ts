// The one place the site's identity lives (CLAUDE.md: name strings live only here).
export const site = {
  name: "Muhammad Abdullah",
  shortName: "M.ABDULLAH",
  // D10: working role line, waiting for the owner to confirm.
  role: "Design Engineer",
  description:
    "PLACEHOLDER: one-line pitch about the brand identities and software I build.",
  nav: [
    { href: "/work", label: "Work" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ],
} as const;
