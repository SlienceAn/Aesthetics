import Link from "next/link";
import { getLadder } from "@/lib/data";
import { bucketLabels, getStandings, percent, rankOf } from "@/lib/ladder";
import { LineIcon } from "./LineIcon";
import { MiniRates } from "./LadderCharts";
import styles from "./LadderSummary.module.css";

/** 文明速覽裡的天梯表現。 */
export async function LadderSummary({ slug }: { slug: string }) {
  const { cuts, maps } = await getLadder();
  const buckets = maps[0].civs[slug];
  if (!buckets) {
    return (
      <div className={styles.summary}>
        <h3>天梯表現</h3>
        <p className={styles.empty}>這個文明沒有天梯資料</p>
      </div>
    );
  }
  const standings = getStandings(maps[0]);
  const { winRate, pickRate } = standings.find((s) => s.slug === slug)!;
  const points = bucketLabels(cuts)
    .map((label, i) => ({ label, games: buckets[i][0], rate: buckets[i][1] / buckets[i][0] }))
    .filter((p) => p.games > 0);

  return (
    <div className={styles.summary}>
      <div className={styles.head}>
        <h3>天梯表現</h3>
        <Link href={`/ladder/${slug}`}>看完整數據 →</Link>
      </div>
      <dl className={styles.numbers}>
        <div>
          <dt>勝率</dt>
          <dd>
            <strong>{percent(winRate)}</strong>第 {rankOf(standings, slug, "winRate")} 名，共{" "}
            {standings.length} 個
          </dd>
        </div>
        <div>
          <dt>使用率</dt>
          <dd>
            <strong>{percent(pickRate)}</strong>第 {rankOf(standings, slug, "pickRate")} 名
          </dd>
        </div>
      </dl>
      <p className={styles.caption}>各分數段勝率（中線 50%）</p>
      <MiniRates points={points} />
    </div>
  );
}

/** 手機版文明頁的勝率與使用率，點了看完整數據。沒有天梯資料時不顯示。 */
export async function LadderStrip({ slug }: { slug: string }) {
  const standings = getStandings((await getLadder()).maps[0]);
  const own = standings.find((s) => s.slug === slug);
  if (!own) return null;
  return (
    <Link href={`/ladder/${slug}`} className={styles.strip}>
      {(
        [
          ["winRate", "勝率"],
          ["pickRate", "使用率"],
        ] as const
      ).map(([key, label]) => (
        <span key={key}>
          {label}
          <strong>{percent(own[key])}</strong>第 {rankOf(standings, slug, key)} 名
        </span>
      ))}
      <LineIcon name="next" size={20} />
    </Link>
  );
}
