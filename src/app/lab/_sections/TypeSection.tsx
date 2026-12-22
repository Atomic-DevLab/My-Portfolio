import { LabSection } from "../_components/LabSection";

// Class names are written out in full so Tailwind's scanner finds them.
const roles = [
  {
    className: "type-section",
    use: "Section headings (h2)",
    sample: "Asset profile",
  },
  {
    className: "type-title",
    use: "The phone menu's links, a scene cut's title",
    sample: "Archive",
  },
  {
    className: "type-heading",
    use: "Headings in a narrow column, the role on Home",
    sample: "Design engineer",
  },
  {
    className: "type-subheading",
    use: "Sub-sections and panel titles (h3)",
    sample: "Nano-gel armour",
  },
  {
    className: "type-lead",
    use: "Opening paragraph of a page",
    sample:
      "I design brand identities for cyberpunk, futuristic and gaming worlds, and I build the software that carries them.",
  },
  {
    className: "type-body",
    use: "All reading text, kept within 68 characters per line",
    sample:
      "The server accepts a TCP connection, parses the HTTP request line and headers, then hands the work to a thread pool so a slow client never blocks the others. Static files are served from a thread-safe cache.",
  },
  {
    className: "type-control",
    use: "Buttons, navigation, form controls",
    sample: "Open file",
  },
  {
    className: "type-readout",
    use: "Numbers that are looked at: a page's number, the local time",
    sample: "001",
  },
  {
    className: "type-label",
    use: "Real metadata: category, file ID, year",
    sample: "File MA-007 // Brand identity // 2026",
  },
  {
    className: "type-micro",
    use: "Small data: years, counts, dimensions",
    sample: "© 2026 // 1920 × 1080 // 7 files",
  },
] as const;

export function TypeSection() {
  return (
    <LabSection
      id="type"
      title="Type roles"
      phase="Phase 2"
      description="Dossier, the site's own typeface, in three weights: 900 for titles, 500 for controls, 300 for labels and numbers. Chakra Petch for reading, Martian Mono for code only. Use a role instead of combining size, weight and tracking by hand."
    >
      <ul className="space-y-10">
        {roles.map((role) => (
          <li
            key={role.className}
            className="grid gap-3 md:grid-cols-[14rem_1fr]"
          >
            <div>
              <p className="type-label text-bone">{role.className}</p>
              <p className="mt-1 type-micro text-steel">{role.use}</p>
            </div>
            <p className={`${role.className} max-w-prose`}>{role.sample}</p>
          </li>
        ))}
      </ul>
    </LabSection>
  );
}
