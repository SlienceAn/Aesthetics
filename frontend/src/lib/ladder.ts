import type { Ladder, Standing, Tally } from "@/types";

/** 少於這個場數時，勝率只供參考。 */
export const MIN_GAMES = 300;

export const percent = (value: number) => `${(value * 100).toFixed(1)}%`;
export const count = (value: number) => value.toLocaleString("en-US");
/** 2026-10-03 → 10/3 */
export const shortDate = (date: string) => date.split("-").slice(1).map(Number).join("/");

export function bucketLabels(cuts: number[]) {
  return [
    `${cuts[0]} 以下`,
    ...cuts.slice(1).map((cut, i) => `${cuts[i]}–${cut - 1}`),
    `${cuts[cuts.length - 1]} 以上`,
  ];
}

export function total(buckets: Tally[] = []): Tally {
  return buckets.reduce<Tally>(([g, w], [games, wins]) => [g + games, w + wins], [0, 0]);
}

/** 95% 誤差範圍。 */
export const margin = (rate: number, games: number) =>
  1.96 * Math.sqrt((rate * (1 - rate)) / games);

/** 各文明的勝率與使用率，依勝率排列。bucket 省略時合計全部分數段。 */
export function getStandings(map: Ladder["maps"][number], bucket?: number): Standing[] {
  const rows = Object.entries(map.civs)
    .map(([slug, buckets]) => {
      const [games, wins] = bucket === undefined ? total(buckets) : buckets[bucket];
      return { slug, games, winRate: wins / games };
    })
    .filter(({ games }) => games > 0);
  const sum = rows.reduce((n, { games }) => n + games, 0);
  return rows
    .map((row) => ({ ...row, pickRate: row.games / sum }))
    .sort((a, b) => b.winRate - a.winRate);
}

export const rankOf = (standings: Standing[], slug: string, key: "winRate" | "pickRate") => {
  const value = standings.find((s) => s.slug === slug)![key];
  return 1 + standings.filter((s) => s[key] > value).length;
};

/** 以 50% 為中心、上下對稱的刻度；position 回傳距離頂端的百分比。 */
export function centeredScale(extent: number) {
  const step = extent > 0.12 ? 0.05 : extent > 0.05 ? 0.02 : 0.01;
  const steps = Math.floor(extent / step);
  return {
    ticks: Array.from({ length: steps * 2 + 1 }, (_, i) => 0.5 + (steps - i) * step),
    position: (rate: number) => ((0.5 + extent - rate) / (2 * extent)) * 100,
  };
}
