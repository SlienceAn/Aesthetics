import type { Metadata } from "next";
import { BuildingCard } from "@/components/BuildingCard";
import { getMonasteries } from "@/lib/data";

export const metadata: Metadata = { title: "修道院" };

export default async function MonasteriesPage() {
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
