"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  MIN_GAMES,
  bucketLabels,
  centeredScale,
  count,
  getStandings,
  percent,
  shortDate,
} from "@/lib/ladder";
import type { CivilizationSummary, Ladder, Standing } from "@/types";
import { GridLines, Tip, WinRateBar } from "./LadderCharts";
import charts from "./LadderCharts.module.css";
import styles from "./LadderExplorer.module.css";
import { LadderTiles } from "./LadderTiles";

type Civilization = Pick<CivilizationSummary, "slug" | "name" | "emblem">;
type Row = Standing & Civilization;
type SortKey = "winRate" | "pickRate";
type Props = {
  ladder: Pick<Ladder, "from" | "to" | "cuts" | "maps">;
  civilizations: Civilization[];
};

export function LadderExplorer({ ladder, civilizations }: Props) {
  const [bucket, setBucket] = useState<number>();
  const [mapSlug, setMapSlug] = useState("all");
  const [sort, setSort] = useState<SortKey>("winRate");

  const bySlug = new Map(civilizations.map((c) => [c.slug, c]));
  const map = ladder.maps.find((m) => m.slug === mapSlug)!;
  const rows: Row[] = getStandings(map, bucket).map((s) => ({ ...bySlug.get(s.slug)!, ...s }));
  const byPicks = [...rows].sort((a, b) => b.pickRate - a.pickRate);
  const best = rows.find((r) => r.games >= MIN_GAMES);
  const popular = byPicks[0];
  const few = rows.filter((r) => r.games < MIN_GAMES).length;
  const missing = civilizations.length - rows.length;
  const extent = Math.max(...rows.map((r) => Math.abs(r.winRate - 0.5)));

  return (
    <>
      <h1>天梯數據</h1>
      <p className="muted">看哪些文明強、哪些文明熱門。點任何文明看詳細。</p>

      <div className={`${styles.panel} ${styles.filters}`}>
        <div role="group" aria-label="分數段">
          <span className={styles.filterLabel}>分數段</span>
          {["全部", ...bucketLabels(ladder.cuts)].map((label, index) => {
            const value = index === 0 ? undefined : index - 1;
            return (
              <button
                key={label}
                type="button"
                className="pill"
                aria-pressed={bucket === value}
                onClick={() => setBucket(value)}
              >
                {label}
              </button>
            );
          })}
        </div>
        <label>
          <span className={styles.filterLabel}>地圖</span>
          <select value={mapSlug} onChange={(e) => setMapSlug(e.target.value)}>
            {ladder.maps.map(({ slug, name }) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className={styles.warning} role="status">
        {few > 0 &&
          `這個條件下有 ${few} 個文明不到 ${MIN_GAMES} 場，以淡色顯示，勝率僅供參考。`}
      </p>

      <LadderTiles
        items={[
          best
            ? { label: "勝率最高", value: <Name civ={best} />, note: percent(best.winRate) }
            : {
                label: "勝率最高",
                value: "場數不足",
                note: `每個文明都不到 ${MIN_GAMES} 場`,
              },
          {
            label: "最多人用",
            value: <Name civ={popular} />,
            note: `使用率 ${percent(popular.pickRate)}`,
          },
          {
            label: "有資料的文明",
            value: rows.length,
            note: `共 ${civilizations.length} 個，其餘 ${missing} 個沒有天梯資料`,
          },
          {
            label: "文明出場次數",
            value: count(rows.reduce((sum, r) => sum + r.games, 0)),
            note: `${shortDate(ladder.from)}～${shortDate(ladder.to)}`,
          },
        ]}
      />

      <section className={styles.panel}>
        <h2>強度與人氣</h2>
        <p className={styles.hint}>越上面勝率越高，越右邊越多人用</p>
        <Scatter rows={rows} extent={extent} />
      </section>

      <section className={styles.panel}>
        <div className={styles.rankHead}>
          <div>
            <h2>全部文明</h2>
            <p className={styles.hint}>
              {sort === "winRate" ? "長條從 50% 往右是贏多，往左是輸多" : "長條越長，越多人使用"}
            </p>
          </div>
          <div role="group" aria-label="排序">
            {(
              [
                ["winRate", "照勝率"],
                ["pickRate", "照使用率"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className="pill"
                aria-pressed={sort === key}
                onClick={() => setSort(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <ol className={styles.rank}>
          {(sort === "winRate" ? rows : byPicks).map((r, index) => (
            <li key={r.slug}>
              <Link
                href={`/ladder/${r.slug}`}
                prefetch={false}
                className={charts.hasTip}
                data-few={r.games < MIN_GAMES}
              >
                <span className={styles.number}>{index + 1}</span>
                <Emblem civ={r} size={28} />
                <span className={styles.name}>{r.name}</span>
                {sort === "winRate" ? (
                  <WinRateBar rate={r.winRate} extent={extent} />
                ) : (
                  <span className={styles.pickBar} aria-hidden="true">
                    <span style={{ width: `${(r.pickRate / popular.pickRate) * 100}%` }} />
                  </span>
                )}
                <span className={styles.value}>{percent(r[sort])}</span>
                <RowTip row={r} align="end" />
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

/** 橫軸是使用率（對數），縱軸是勝率。 */
function Scatter({ rows, extent }: { rows: Row[]; extent: number }) {
  const scale = centeredScale(Math.max(0.05, extent) * 1.1);
  const picks = rows.map((r) => r.pickRate);
  const min = Math.log(Math.min(...picks) * 0.85);
  const max = Math.log(Math.max(...picks) * 1.15);
  // Math.log 在伺服器和瀏覽器的末位小數可能不同，取兩位小數避免 hydration 警告
  const x = (pickRate: number) =>
    Number((((Math.log(pickRate) - min) / (max - min)) * 100).toFixed(2));
  const ticks = [0.0025, 0.005, 0.01, 0.02, 0.04, 0.08].filter((t) => x(t) > 0 && x(t) < 100);
  return (
    <div className={styles.scatter}>
      <div className={styles.scatterPlot}>
        <GridLines scale={scale} />
        <div className={styles.corners}>
          {["冷門但強", "熱門又強", "冷門且弱", "熱門但弱"].map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        {rows.map((r) => (
          <Link
            key={r.slug}
            href={`/ladder/${r.slug}`}
            prefetch={false}
            className={`${charts.hasTip} ${styles.point}`}
            data-few={r.games < MIN_GAMES}
            style={{ left: `${x(r.pickRate)}%`, top: `${scale.position(r.winRate)}%` }}
          >
            <Emblem civ={r} size={28} />
            <RowTip row={r} align={x(r.pickRate) < 50 ? "start" : "end"} />
          </Link>
        ))}
      </div>
      <div className={styles.scatterAxis} aria-hidden="true">
        {ticks.map((t) => (
          <span key={t} style={{ left: `${x(t)}%` }}>
            {t * 100}%
          </span>
        ))}
      </div>
      <p className={styles.axisTitle}>使用率 →</p>
    </div>
  );
}

function RowTip({ row, align }: { row: Row; align: "start" | "end" }) {
  return (
    <Tip align={align}>
      <strong>{row.name}</strong>
      勝率 {percent(row.winRate)}
      <br />
      使用率 {percent(row.pickRate)}
      <br />
      {count(row.games)} 場
    </Tip>
  );
}

function Emblem({ civ, size }: { civ: Civilization; size: number }) {
  return civ.emblem && <Image src={civ.emblem} alt="" width={size} height={size} unoptimized />;
}

function Name({ civ }: { civ: Civilization }) {
  return (
    <>
      <Emblem civ={civ} size={32} />
      {civ.name}
    </>
  );
}
