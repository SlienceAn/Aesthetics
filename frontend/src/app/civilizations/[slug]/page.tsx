import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { BuildingCard } from "@/components/BuildingCard";
import { GameData } from "@/components/GameData";
import { VisitedToggle } from "@/components/VisitedToggle";
import { getCivilization, getCivilizations } from "@/lib/data";

type Props = PageProps<"/civilizations/[slug]">;

// 所有文明頁都在 build 時產生，其他網址回傳 404
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getCivilizations()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const civilization = await getCivilization((await params).slug);
  if (!civilization) notFound();
  return { title: civilization.name, description: civilization.summary ?? civilization.focus };
}

export default async function CivilizationPage({ params }: Props) {
  const civilization = await getCivilization((await params).slug);
  if (!civilization) notFound();
  return (
    <>
      {civilization.emblem && (
        <Image src={civilization.emblem} alt="" width={104} height={104} unoptimized />
      )}
      <h1>{civilization.name}</h1>
      <p className="lead">
        {civilization.nameEn}
        {civilization.focus && `・${civilization.focus}`}
      </p>
      <p>
        <VisitedToggle slug={civilization.slug} />
      </p>
      {civilization.summary && <p>{civilization.summary}</p>}
      <GameData civilization={civilization} />
      {civilization.buildings.length > 0 && (
        <section>
          <h2>建築</h2>
          <div className="grid">
            {civilization.buildings.map((b) => (
              <BuildingCard key={b.slug} building={b} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
