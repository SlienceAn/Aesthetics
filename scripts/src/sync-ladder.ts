// 從 aoestats.io 抓取最近 90 天的天梯數據，寫入 data/ladder.json
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { DATA_DIR, loadData, type Ladder } from "./data.js";

interface Row {
  name: string;
  games: number;
  wins: number;
  bucket: number;
}
interface ApiResponse {
  filters: { range: { from: string; to: string } };
  rows: { civs: Row[]; maps: Row[] };
}

const CUTS = [1000, 1200, 1400, 1600, 1800];
const MAP_COUNT = 8;
const WEEK_COUNT = 12;
const DAY = 86_400_000;
const MAP_NAMES: Record<string, string> = {
  arabia: "阿拉伯",
  arena: "競技場",
  megarandom: "超級隨機",
  arabian_desert: "阿拉伯沙漠",
  mediterranean: "地中海",
  fortress: "堡壘",
  islands: "島嶼",
  nomad: "游牧",
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const isoDate = (ms: number) => new Date(ms).toISOString().slice(0, 10);

async function fetchStats(params: Record<string, string>): Promise<ApiResponse> {
  const url = `https://aoestats.io/api/stats?${new URLSearchParams(params)}`;
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": "data-sync-script/0.1" } });
    if (res.ok) {
      const body = (await res.json()) as ApiResponse;
      if (!body.rows?.civs?.length) throw new Error(`沒有文明資料：${url}`);
      await sleep(1000);
      return body;
    }
    if ((res.status !== 429 && res.status < 500) || attempt === 4) {
      throw new Error(`aoestats 回應 HTTP ${res.status}：${url}`);
    }
    await sleep(5000 * attempt);
  }
}

/** 每個文明在各分數段的 [場數, 勝場]。 */
function byCivilization(rows: Row[], buckets: number) {
  const civs: Record<string, [number, number][]> = {};
  for (const { name, bucket, games, wins } of rows) {
    civs[name] ??= Array.from({ length: buckets }, () => [0, 0]);
    civs[name][bucket] = [games, wins];
  }
  return Object.fromEntries(Object.entries(civs).sort(([a], [b]) => a.localeCompare(b)));
}

const cuts = CUTS.join(",");
const all = await fetchStats({ cuts });
const { from, to } = all.filters.range;

const mapGames = new Map<string, number>();
for (const { name, games } of all.rows.maps) {
  mapGames.set(name, (mapGames.get(name) ?? 0) + games);
}
const topMaps = [...mapGames].sort((a, b) => b[1] - a[1]).slice(0, MAP_COUNT);

const maps: Ladder["maps"] = [
  { slug: "all", name: "全部地圖", civs: byCivilization(all.rows.civs, CUTS.length + 1) },
];
for (const [slug] of topMaps) {
  if (!MAP_NAMES[slug]) console.warn(`地圖「${slug}」沒有中文名，請補到 MAP_NAMES 後重跑`);
  const { rows } = await fetchStats({ cuts, map: slug, from, to });
  maps.push({ slug, name: MAP_NAMES[slug] ?? slug, civs: byCivilization(rows.civs, CUTS.length + 1) });
}

// 只取完整的週（週一到週日）
const weeks: Ladder["weeks"] = [];
const end = Date.parse(to);
const lastSunday = end - new Date(end).getUTCDay() * DAY;
for (let i = WEEK_COUNT - 1; i >= 0; i--) {
  const sunday = lastSunday - i * 7 * DAY;
  const monday = isoDate(sunday - 6 * DAY);
  if (monday < from) continue;
  const { rows } = await fetchStats({ from: monday, to: isoDate(sunday) });
  const civs = Object.entries(byCivilization(rows.civs, 1)).map(([slug, [total]]) => [slug, total]);
  weeks.push({ from: monday, civs: Object.fromEntries(civs) });
}

const ladder: Ladder = { from, to, cuts: CUTS, maps, weeks };
// 數字陣列放在同一行，方便看差異
const json = JSON.stringify(ladder, null, 2).replace(/\[[\d\s,[\]]+\]/g, (m) =>
  m.replace(/\s+/g, ""),
);
writeFileSync(join(DATA_DIR, "ladder.json"), json + "\n");
loadData();
console.log(
  `已更新 ${from}～${to}：${Object.keys(maps[0].civs).length} 個文明、${topMaps.length} 張地圖、${weeks.length} 週`,
);
