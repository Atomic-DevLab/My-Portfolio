import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { spaceContent } from "@/content/space";
import { SheetsLab } from "../SpaceLab";

export const metadata: Metadata = {
  title: "Space screens lab",
  robots: { index: false, follow: false },
};

export default function SheetsLabPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <SheetsLab content={spaceContent} />;
}
