import type { ReactNode } from "react";

const widths = [
  { label: "360 px", className: "max-w-[360px]" },
  { label: "768 px", className: "max-w-[768px]" },
  { label: "Full width", className: "" },
] as const;

/** Renders the same specimen at a phone, a tablet and the full width. */
export function WidthSpecimens({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-8">
      {widths.map((width) => (
        <div key={width.label}>
          <p className="type-micro text-steel">{width.label}</p>
          <div className={`mt-4 ${width.className}`}>{children}</div>
        </div>
      ))}
    </div>
  );
}
