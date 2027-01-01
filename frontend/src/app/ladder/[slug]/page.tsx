import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { LadderSource, RateChart, Tip, WinRateBar } from "@/components/LadderCharts";
import charts from "@/components/LadderCharts.module.css";
import { MobileBar } from "@/components/MobileBar";
import { LadderTiles } from "@/components/LadderTiles";
import { getCivilization, getLadder } from "@/lib/data";
import {
  MIN_GAMES,
  bucketLabels,
  count,
  getStandings,
  margin,
  percent,
  rankOf,
  shortDate,
  total,
} from "@/lib/ladder";
import type { Tally } from "@/types";
import styles from "./page.module.css";

type Props = PageProps<"/ladder/[slug]">;

export const dynamicParams = false;

export async function generateStaticParams() {
  return Object.keys((await getLadder()).maps[0].civs).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCivilization((await params).slug);
  if (!c) notFound();
  return { title: `${c.name}天梯數據`, description: `${c.name}在各分數段、各地圖的勝率與走勢。` };
}

const toPoint = (label: string, title: string, [games, wins]: Tally) => {
  const rate = wins / games;
  return { label, title, games, rate, margin: margin(rate, games) };
};

export default async function CivilizationLadderPage({ params }: Props) {
  const { slug } = await params;
  const [c, ladder] = await Promise.all([getCivilization(slug), getLadder()]);
  const [all, ...maps] = ladder.maps;
  if (!c || !all.civs[slug]) notFound();

  const standings = getStandings(all);
  const { games, winRate, pickRate } = standings.find((s) => s.slug === slug)!;
  const buckets = bucketLabels(ladder.cuts)
    .map((label, i) => toPoint(label, `分數 ${label}`, all.civs[slug][i]))
    .filter((p) => p.games > 0);
  const weeks = ladder.weeks
    .filter((week) => week.civs[slug]?.[0])
    .map((week) => {
      const date = shortDate(week.from);
      return toPoint(date, `${date} 起的一週`, week.civs[slug]);
    });
  const mapRates = maps
    .map(({ slug: map, name, civs }) => ({ map, ...toPoint(name, name, total(civs[slug])) }))
    .filter((m) => m.games > 0)
    .sort((a, b) => b.rate - a.rate);
  const bestMap = mapRates.find((m) => m.games >= MIN_GAMES);
  const extent = Math.max(...mapRates.map((m) => Math.abs(m.rate - 0.5)));
  const bucketExtent = Math.max(0.01, ...buckets.map((b) => Math.abs(b.rate - 0.5)));

  return (
    <>
      <MobileBar
        title={c.name}
        titleAs="h1"
        subtitle="天梯數據"
        image={c.emblem}
        back={{ href: "/ladder", label: "回到天梯數據" }}
      />
      <Breadcrumb items={[{ label: "天梯數據", href: "/ladder" }, { label: c.name }]} />
      <div className={styles.head}>
        {c.emblem && <Image src={c.emblem} alt="" width={64} height={64} unoptimized />}
        <h1>{c.name}</h1>
        <Link href={`/civilizations/${slug}`} className="button button-outline">
          看文明介紹
        </Link>
      </div>

      <LadderTiles
        items={[
          {
            label: "勝率",
            value: percent(winRate),
            note: `第 ${rankOf(standings, slug, "winRate")} 名，共 ${standings.length} 個文明`,
          },
          {
            label: "使用率",
            value: percent(pickRate),
            note: `第 ${rankOf(standings, slug, "pickRate")} 名`,
          },
          {
            label: "勝率最高的地圖",
            value: bestMap?.title ?? "場數不足",
            note: bestMap ? `勝率 ${percent(bestMap.rate)}` : `每張地圖都不到 ${MIN_GAMES} 場`,
          },
          {
            label: "統計場數",
            value: count(games),
            note: `${shortDate(ladder.from)}～${shortDate(ladder.to)}`,
          },
        ]}
      />

      <div className={styles.columns}>
        <section className={styles.panel}>
          <h2>各分數段勝率</h2>
          <p className="desktop-only">直線是誤差範圍，場數越少越長</p>
          <p className="mobile-only">長條從 50% 往右是贏多，往左是輸多</p>
          <div className="desktop-only">
            <RateChart points={buckets} />
          </div>
          <ul className={`mobile-only ${styles.maps}`}>
            {buckets.map((b) => (
              <li key={b.label} data-few={b.games < MIN_GAMES}>
                <span>{b.label}</span>
                <WinRateBar rate={b.rate} extent={bucketExtent} />
                <strong>{percent(b.rate)}</strong>
              </li>
            ))}
          </ul>
        </section>
        <section className={styles.panel}>
          <h2>各地圖勝率</h2>
          <p>長條從 50% 往右是贏多，往左是輸多</p>
          <ul className={styles.maps}>
            {mapRates.map((m) => (
              <li
                key={m.map}
                className={charts.hasTip}
                data-few={m.games < MIN_GAMES}
                tabIndex={0}
              >
                <span>{m.title}</span>
                <WinRateBar rate={m.rate} extent={extent} />
                <strong>{percent(m.rate)}</strong>
                <Tip align="end">
                  <strong>{m.title}</strong>
                  勝率 {percent(m.rate)}（±{percent(m.margin)}）
                  <br />
                  {count(m.games)} 場
                </Tip>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className={styles.panel}>
        <h2>每週勝率走勢</h2>
        <p>淺色區域是誤差範圍</p>
        <RateChart points={weeks} line />
      </section>
      <Link
        href={`/civilizations/${slug}`}
        className={`mobile-only button button-outline ${styles.more}`}
      >
        看文明介紹
      </Link>
      <LadderSource from={ladder.from} to={ladder.to} />
    </>
  );
}
