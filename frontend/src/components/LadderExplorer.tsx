"use client";

import Image from "next/image";
import Link from "next/link";
import { type MouseEvent, useState } from "react";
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
import { LineIcon } from "./LineIcon";
import { MobileBar } from "./MobileBar";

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
  // 手機版一次只看排行或分布圖；電腦版兩個都顯示
  const [view, setView] = useState<"rank" | "chart">("rank");
  const buckets = ["全部", ...bucketLabels(ladder.cuts)];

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
      <h1 className="visually-hidden">天梯數據</h1>
      <MobileBar title="天梯數據">
        <span className={styles.period}>
          {shortDate(ladder.from)}～{shortDate(ladder.to)}
        </span>
      </MobileBar>

      <div className={`${styles.panel} ${styles.filters}`}>
        <div className={`mobile-only ${styles.views}`} role="group" aria-label="顯示方式">
          {(
            [
              ["rank", "排行"],
              ["chart", "分布圖"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() => setView(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="mobile-only">
          <span className={styles.filterLabel}>分數</span>
          <select
            value={bucket ?? ""}
            onChange={(e) => setBucket(e.target.value ? Number(e.target.value) : undefined)}
          >
            {buckets.map((label, index) => (
              <option key={label} value={index === 0 ? "" : index - 1}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div className="desktop-only" role="group" aria-label="分數段">
          <span className={styles.filterLabel}>分數段</span>
          {buckets.map((label, index) => {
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

      <div className="desktop-only">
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
      </div>

      <section className={styles.panel} data-view="chart" data-current={view === "chart"}>
        <h2>強度與人氣</h2>
        <p className={styles.hint}>
          越上面勝率越高，越右邊越多人用<span className="mobile-only">。點圓點看文明</span>
        </p>
        <Scatter rows={rows} extent={extent} />
      </section>

      <section className={styles.panel} data-view="rank" data-current={view === "rank"}>
        <div className={`mobile-only ${styles.columnsHead}`}>
          <span>文明</span>
          {(
            [
              ["winRate", "勝率"],
              ["pickRate", "使用率"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-label={`照${label}排序`}
              aria-pressed={sort === key}
              onClick={() => setSort(key)}
            >
              {label}
              {sort === key && <LineIcon name="down" size={14} />}
            </button>
          ))}
        </div>
        <div className={`desktop-only ${styles.rankHead}`}>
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
                <span className={`desktop-only ${styles.value}`}>{percent(r[sort])}</span>
                {(["winRate", "pickRate"] as const).map((key) => (
                  <span
                    key={key}
                    className={`mobile-only ${styles.value}`}
                    data-secondary={key !== sort}
                  >
                    {percent(r[key])}
                  </span>
                ))}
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
  const [selectedSlug, setSelectedSlug] = useState<string>();
  const scale = centeredScale(Math.max(0.05, extent) * 1.1);
  const picks = rows.map((r) => r.pickRate);
  const min = Math.log(Math.min(...picks) * 0.85);
  const max = Math.log(Math.max(...picks) * 1.15);
  // Math.log 在伺服器和瀏覽器的末位小數可能不同，取兩位小數避免 hydration 警告
  const x = (pickRate: number) =>
    Number((((Math.log(pickRate) - min) / (max - min)) * 100).toFixed(2));
  const ticks = [0.0025, 0.005, 0.01, 0.02, 0.04, 0.08].filter((t) => x(t) > 0 && x(t) < 100);
  const selected =
    rows.find((r) => r.slug === selectedSlug) ??
    rows.reduce((a, b) => (b.pickRate > a.pickRate ? b : a));

  // 圓點很密，手指點不準，所以選離點擊位置最近的一個
  function selectNearest(e: MouseEvent<HTMLDivElement>) {
    if (e.detail === 0) return; // 鍵盤操作由圓點自己的 onClick 處理
    const box = e.currentTarget.getBoundingClientRect();
    const distance = (r: Row) =>
      Math.hypot(
        box.left + (x(r.pickRate) / 100) * box.width - e.clientX,
        box.top + (scale.position(r.winRate) / 100) * box.height - e.clientY,
      );
    setSelectedSlug(rows.reduce((a, b) => (distance(b) < distance(a) ? b : a)).slug);
  }

  return (
    <div className={styles.scatter}>
      <div className={styles.scatterPlot} onClick={selectNearest}>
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
            className={`desktop-only ${charts.hasTip} ${styles.point}`}
            data-few={r.games < MIN_GAMES}
            style={{ left: `${x(r.pickRate)}%`, top: `${scale.position(r.winRate)}%` }}
          >
            <Emblem civ={r} size={28} />
            <RowTip row={r} align={x(r.pickRate) < 50 ? "start" : "end"} />
          </Link>
        ))}
        {rows.map((r) => (
          <button
            key={r.slug}
            type="button"
            className={`mobile-only ${styles.dot}`}
            aria-label={r.name}
            aria-pressed={r.slug === selected.slug}
            data-few={r.games < MIN_GAMES}
            style={{ left: `${x(r.pickRate)}%`, top: `${scale.position(r.winRate)}%` }}
            onClick={(e) => e.detail === 0 && setSelectedSlug(r.slug)}
          />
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
      <Link
        href={`/ladder/${selected.slug}`}
        prefetch={false}
        className={`mobile-only ${styles.selected}`}
      >
        <Emblem civ={selected} size={32} />
        <strong>{selected.name}</strong>
        <span>
          勝率<strong>{percent(selected.winRate)}</strong>
        </span>
        <span>
          使用率<strong>{percent(selected.pickRate)}</strong>
        </span>
        <LineIcon name="next" size={20} />
      </Link>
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
