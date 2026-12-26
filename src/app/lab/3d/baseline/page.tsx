import type { Metadata } from "next";
import { IdCard } from "@/components/panels/IdCard";
import { HeroLab } from "../_components/HeroLab";

export const metadata: Metadata = {
  title: "3D lab: baseline",
  robots: { index: false, follow: false },
};

/** The home hero before the 3D (D35): the reference every concept was judged against. */
export default function BaselinePage() {
  return <HeroLab right={<IdCard />} />;
}
