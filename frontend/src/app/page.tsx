import { connection } from "next/server";
import { CivilizationSearch } from "@/components/CivilizationSearch";
import { getCivilizations } from "@/lib/api";

export default async function HomePage() {
  await connection(); // build 時不呼叫後端；API 回應仍會快取
  const civilizations = await getCivilizations();
  return (
    <>
      <h1>Aesthetics</h1>
      <p className="lead">從建築認識各個文明</p>
      <CivilizationSearch civilizations={civilizations} />
    </>
  );
}
