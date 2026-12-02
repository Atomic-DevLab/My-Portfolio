/**
 * Frame geometry tokens: 45-degree chamfer cut sizes, in px.
 *
 * They live here rather than in globals.css because the geometry code does
 * math with them (outlines, concentric cuts). Small on purpose (D20).
 */
export const chamfer = {
  xs: 3,
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
} as const;

export type ChamferSize = keyof typeof chamfer;
