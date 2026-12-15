import type { Metadata } from "next";
import { StationCard } from "@/components/panels/StationCard";
import { HeroLab } from "../_components/HeroLab";

export const metadata: Metadata = {
  title: "3D lab: station point",
  robots: { index: false, follow: false },
};

/** The Station Point inside the real home hero, in the ID card's place. */
export default function StationPointPage() {
  return <HeroLab right={<StationCard />} />;
}
