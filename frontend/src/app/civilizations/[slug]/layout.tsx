import Image from "next/image";
import { notFound } from "next/navigation";
import { CivilizationBreadcrumb, CivilizationTabs } from "@/components/CivilizationNav";
import { MobileBar } from "@/components/MobileBar";
import { PrevNext } from "@/components/PrevNext";
import { VisitedButton, VisitedToggle } from "@/components/VisitedToggle";
import { getCivilization, getCivilizations, getNeighbors } from "@/lib/data";
import { regionLabel } from "@/lib/regions";
import styles from "./layout.module.css";

// 所有文明頁都在 build 時產生，其他網址回傳 404
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getCivilizations()).map(({ slug }) => ({ slug }));
}

export default async function CivilizationLayout({
  children,
  params,
}: LayoutProps<"/civilizations/[slug]">) {
  const c = await getCivilization((await params).slug);
  if (!c) notFound();
  const { previous, next } = await getNeighbors(c.slug);
  const region = regionLabel(c.region);

  return (
    <>
      <MobileBar
        title={c.name}
        titleAs="h1"
        subtitle={c.nameEn}
        image={c.emblem}
        back={{ href: "/", label: "回到文明總覽" }}
      >
        <VisitedButton slug={c.slug} />
      </MobileBar>
      <CivilizationBreadcrumb slug={c.slug} name={c.name} region={c.region} />
      <div className={styles.head}>
        {c.emblem && (
          <Image src={c.emblem} alt="" width={72} height={72} unoptimized className={styles.emblem} />
        )}
        <h1>
          {c.name} <small lang="en">{c.nameEn}</small>
        </h1>
        <VisitedToggle slug={c.slug} />
      </div>
      <div className={styles.content}>
        <CivilizationTabs slug={c.slug} />
        {children}
      </div>
      <PrevNext
        previous={{
          href: `/civilizations/${previous.slug}`,
          label: `← 上一個文明 · ${region}`,
          name: previous.name,
          image: previous.emblem,
        }}
        next={{
          href: `/civilizations/${next.slug}`,
          label: `下一個文明 · ${region} →`,
          name: next.name,
          image: next.emblem,
        }}
      />
    </>
  );
}
