/**
 * The sheet grid (D26): small `+` crosshairs every 160 px behind every
 * page, fixed like a HUD glass, as on the КИБЕРСИСТЕМ site and the T-012
 * sheets. Sparse vector marks, not a texture: one pattern, drawn with crisp
 * edges in the faintest line colour. Hidden from screen readers, ignores
 * the pointer, never printed.
 */
export function GridBackdrop() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-form-grid
      className="hud-print-hidden pointer-events-none fixed inset-0 -z-20 size-full text-line"
    >
      <defs>
        <pattern
          id="hud-grid"
          width="160"
          height="160"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M80 75V86M75 80H86"
            className="stroke-current"
            strokeWidth={1}
            shapeRendering="crispEdges"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hud-grid)" />
    </svg>
  );
}
