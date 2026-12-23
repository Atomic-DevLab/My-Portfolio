import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { spaceContent } from "@/content/space";
import { SpaceLab } from "./SpaceLab";

export const metadata: Metadata = {
  title: "Space lab",
  robots: { index: false, follow: false },
};

export default function SpaceLabPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <SpaceLab content={spaceContent} />;
}
