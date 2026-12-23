import { plates } from "@/content/pages";
import { site } from "@/content/site";
import { shareCard } from "../_og/card";

export { contentType, size } from "../_og/card";
export const alt = `The archive of ${site.name}'s work`;

export default function Image() {
  return shareCard(plates.work, "work");
}
