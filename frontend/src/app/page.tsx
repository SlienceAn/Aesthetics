import { Suspense } from "react";
import { CivilizationExplorer, CivilizationExplorerView } from "@/components/CivilizationExplorer";
import { getCivilizations } from "@/lib/data";

export default async function HomePage() {
  const civilizations = await getCivilizations();
  // 網址的篩選條件要到瀏覽器才知道，靜態 HTML 先顯示全部文明
  return (
    <Suspense fallback={<CivilizationExplorerView civilizations={civilizations} params={null} />}>
      <CivilizationExplorer civilizations={civilizations} />
    </Suspense>
  );
}
