import { connection } from "next/server";
import { getCivilizations } from "@/lib/api";
import { VisitedProgress } from "./VisitedProgress";

export async function VisitedSummary() {
  await connection();
  // 後端無法連線時只隱藏進度，不影響整個頁面
  const civilizations = await getCivilizations().catch(() => null);
  return civilizations && <VisitedProgress slugs={civilizations.map((c) => c.slug)} />;
}
