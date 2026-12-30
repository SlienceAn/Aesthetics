import { connection } from "next/server";
import { CivilizationExplorer } from "@/components/CivilizationExplorer";
import { getCivilizations } from "@/lib/api";

export default async function HomePage() {
  await connection(); // build 時不呼叫後端；API 回應仍會快取
  return <CivilizationExplorer civilizations={await getCivilizations()} />;
}
