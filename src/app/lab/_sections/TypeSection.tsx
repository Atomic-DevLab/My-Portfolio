import { LabSection } from "../_components/LabSection";

// Class names are written out in full so Tailwind's scanner finds them.
const roles = [
  {
    className: "type-display",
    use: "One per page at most: the hero name or a file title",
    sample: "Muhammad Abdullah",
  },
  {
    className: "type-title",
    use: "Page titles (h1)",
    sample: "Archive",
  },
  {
    className: "type-heading",
    use: "Section headings (h2)",
    sample: "Asset profile",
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
    className: "type-label",
    use: "Real metadata: category, file ID, status",
    sample: "File MA-007 // Status: active // 2026",
  },
  {
    className: "type-micro",
    use: "HUD data: coordinates, serials, readouts",
    sample: "TRK_SIGNAL 48°52.6 S123°23.6 W // NODE_04",
  },
] as const;

export function TypeSection() {
  return (
    <LabSection
      id="type"
      title="Type roles"
      phase="Phase 2"
      description="Archivo stretched to 125% width for headings, Archivo at normal width for reading, Martian Mono for data. Use a role instead of combining size, weight and tracking by hand."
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
