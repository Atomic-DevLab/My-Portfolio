import { markIcon } from "./_og/mark";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** The browser tab's icon: the MA mark. */
export default function Icon() {
  return markIcon(size.width);
}
