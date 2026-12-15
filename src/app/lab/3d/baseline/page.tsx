import type { Metadata } from "next";
import { IdCard } from "@/components/panels/IdCard";
import { HeroLab } from "../_components/HeroLab";

export const metadata: Metadata = {
  title: "3D lab: baseline",
  robots: { index: false, follow: false },
};

/** Today's home hero, unchanged: the reference every concept is judged against. */
export default function BaselinePage() {
  return <HeroLab right={<IdCard focal />} />;
}
