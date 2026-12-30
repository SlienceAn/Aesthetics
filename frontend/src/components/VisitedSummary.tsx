import { getCivilizations } from "@/lib/data";
import { VisitedProgress } from "./VisitedProgress";

export async function VisitedSummary() {
  const civilizations = await getCivilizations();
  return <VisitedProgress slugs={civilizations.map((c) => c.slug)} />;
}
