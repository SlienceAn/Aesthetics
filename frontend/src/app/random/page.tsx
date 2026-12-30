import type { Metadata } from "next";
import { RandomRedirect } from "@/components/RandomRedirect";
import { getCivilizations } from "@/lib/data";

export const metadata: Metadata = { title: "隨機探索" };

export default async function RandomPage() {
  const civilizations = await getCivilizations();
  return <RandomRedirect slugs={civilizations.map((c) => c.slug)} />;
}
