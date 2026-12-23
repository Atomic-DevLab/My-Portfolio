import { plates } from "@/content/pages";
import { site } from "@/content/site";
import { shareCard } from "../_og/card";

export { contentType, size } from "../_og/card";
export const alt = `Contact ${site.name}`;

export default function Image() {
  return shareCard(plates.contact, "contact");
}
