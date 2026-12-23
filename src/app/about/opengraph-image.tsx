import { plates } from "@/content/pages";
import { site } from "@/content/site";
import { shareCard } from "../_og/card";

export { contentType, size } from "../_og/card";
export const alt = `About ${site.name}, ${site.role}`;

export default function Image() {
  return shareCard(plates.about, "about");
}
