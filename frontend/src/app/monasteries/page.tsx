import type { Metadata } from "next";
import { MonasteryExplorer } from "@/components/MonasteryExplorer";
import { getMonasteries } from "@/lib/data";

export const metadata: Metadata = {
  title: "修道院圖鑑",
  description: "世紀帝國 II 修道院的建築風格、對應文明與現實原型。",
};

export default async function MonasteriesPage() {
  const monasteries = (await getMonasteries()).map(
    ({ slug, name, nameEn, category, prototype, place, image, civilizations }) => ({
      slug,
      name,
      nameEn,
      category,
      prototype,
      place,
      image,
      civilizations,
    }),
  );
  return <MonasteryExplorer monasteries={monasteries} />;
}
