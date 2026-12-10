import { markIcon } from "./_og/mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** A phone's home-screen icon: the MA mark on the void, with a margin. */
export default function AppleIcon() {
  return markIcon(size.width, 30);
}
