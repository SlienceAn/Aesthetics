import type { Metadata } from "next";
import { connection } from "next/server";
import { BuildingCard } from "@/components/BuildingCard";
import { getMonasteries } from "@/lib/api";

export const metadata: Metadata = { title: "修道院" };

export default async function MonasteriesPage() {
  await connection(); // build 時不呼叫後端；API 回應仍會快取
  const monasteries = await getMonasteries();
  return (
    <>
      <h1>修道院</h1>
      <p className="lead">各文明的修道院建築</p>
      <div className="grid">
        {monasteries.map((b) => (
          <BuildingCard key={b.slug} building={b} />
        ))}
      </div>
    </>
  );
}
