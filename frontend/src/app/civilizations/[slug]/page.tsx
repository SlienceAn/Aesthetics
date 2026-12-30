import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BuildingCard } from "@/components/BuildingCard";
import { getCivilization } from "@/lib/api";

type Props = PageProps<"/civilizations/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const civilization = await getCivilization((await params).slug);
  if (!civilization) notFound();
  return { title: civilization.name, description: civilization.summary };
}

export default async function CivilizationPage({ params }: Props) {
  const civilization = await getCivilization((await params).slug);
  if (!civilization) notFound();
  return (
    <>
      <h1>{civilization.name}</h1>
      <p className="muted">{civilization.nameEn}</p>
      <p className="lead">{civilization.summary}</p>
      <div className="grid">
        {civilization.buildings.map((b) => (
          <BuildingCard key={b.slug} building={b} />
        ))}
      </div>
    </>
  );
}
