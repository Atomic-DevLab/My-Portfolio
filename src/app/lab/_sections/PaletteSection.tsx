import type { ContrastUse } from "@/lib/contrast";
import { ContrastReadout } from "../_components/ContrastReadout";
import { LabSection } from "../_components/LabSection";

type Swatch = {
  token: string;
  use: ContrastUse | "surface";
  role: string;
};

const swatches: Swatch[] = [
  { token: "void", use: "surface", role: "Base background" },
  { token: "panel", use: "surface", role: "Raised surface" },
  { token: "panel-raised", use: "surface", role: "Higher surface" },
  { token: "bone", use: "text", role: "Primary text and lines" },
  { token: "steel", use: "text", role: "Secondary text" },
  {
    token: "ghost",
    use: "decorative",
    role: "HUD decoration only, never real text",
  },
  { token: "line", use: "decorative", role: "Hairlines and decorative frames" },
  {
    token: "line-strong",
    use: "ui",
    role: "Borders that carry meaning: inputs, outline buttons",
  },
  {
    token: "signal",
    use: "large",
    role: "The brand accent: current page, signal lines, nodes, corner pieces",
  },
  { token: "signal-bright", use: "text", role: "Accent for small text" },
  {
    token: "signal-deep",
    use: "ui",
    role: "Filled red buttons, under bone text (4.9:1)",
  },
  { token: "hazard", use: "text", role: "Real warnings only" },
  { token: "code-green", use: "text", role: "Code windows only: strings" },
  { token: "code-amber", use: "text", role: "Code windows only: numbers" },
  { token: "code-cyan", use: "text", role: "Code windows only: types" },
];

export function PaletteSection() {
  return (
    <LabSection
      id="palette"
      title="Palette"
      phase="Phases 2 and 8.5"
      description="Tactical Ink: white lines on near-black, with red as the brand's signal (D26). Each ratio is measured live from the shipped CSS against the void background."
    >
      <ul className="grid border-t border-l border-line sm:grid-cols-2 lg:grid-cols-3">
        {swatches.map((swatch) => (
          <li
            key={swatch.token}
            className="flex gap-4 border-r border-b border-line p-4"
          >
            <span
              aria-hidden="true"
              className="size-14 shrink-0 border border-line"
              style={{ backgroundColor: `var(--color-${swatch.token})` }}
            />
            <div className="min-w-0">
              <p className="type-label text-bone">{swatch.token}</p>
              <p className="mt-1 type-body text-steel">{swatch.role}</p>
              <p className="mt-2">
                {swatch.use === "surface" ? (
                  <span className="type-micro text-steel">
                    Surface. Not used as text
                  </span>
                ) : (
                  <ContrastReadout token={swatch.token} use={swatch.use} />
                )}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </LabSection>
  );
}
