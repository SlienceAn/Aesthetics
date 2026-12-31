import type { Metadata } from "next";
import { LadderSource } from "@/components/LadderCharts";
import { LadderExplorer } from "@/components/LadderExplorer";
import { getCivilizations, getLadder } from "@/lib/data";

export const metadata: Metadata = {
  title: "天梯數據",
  description: "世紀帝國 II 各文明在排名賽的勝率與使用率，可依分數段和地圖篩選。",
};

export default async function LadderPage() {
  const { from, to, cuts, maps } = await getLadder();
  const civilizations = (await getCivilizations()).map(({ slug, name, emblem }) => ({
    slug,
    name,
    emblem,
  }));
  return (
    <>
      <LadderExplorer ladder={{ from, to, cuts, maps }} civilizations={civilizations} />
      <LadderSource from={from} to={to} />
    </>
  );
}
