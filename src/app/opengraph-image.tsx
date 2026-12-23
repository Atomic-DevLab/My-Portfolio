import { plates } from "@/content/pages";
import { site } from "@/content/site";
import { shareCard } from "./_og/card";

export { contentType, size } from "./_og/card";
export const alt = `${site.name}, ${site.role}: the dossier`;

/** Home's share image, and the default for any page without its own. */
export default function Image() {
  return shareCard(plates.home, "home");
}
