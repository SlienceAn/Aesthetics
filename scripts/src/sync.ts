// 從中文維基百科抓取建築摘要與 Wikidata ID，寫入 data/cache/<slug>.json
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { DATA_DIR, loadData } from "./data.js";

interface Page {
  title: string;
  missing?: boolean;
  extract?: string;
  fullurl?: string;
  lastrevid?: number;
  pageprops?: { wikibase_item?: string };
}
interface Mapping {
  from: string;
  to: string;
}
interface ApiResponse {
  error?: { info: string };
  query?: { pages: Page[]; normalized?: Mapping[]; converted?: Mapping[]; redirects?: Mapping[] };
}

const BATCH_SIZE = 20; // extracts 一次最多 20 篇
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchPages(titles: string[]): Promise<NonNullable<ApiResponse["query"]>> {
  const url = new URL("https://zh.wikipedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    redirects: "1",
    converttitles: "1",
    prop: "extracts|pageprops|info",
    exintro: "1",
    explaintext: "1",
    exlimit: "max",
    ppprop: "wikibase_item",
    inprop: "url",
    variant: "zh-tw",
    titles: titles.join("|"),
  }).toString();

  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": "data-sync-script/0.1" } });
    if (res.ok) {
      const body = (await res.json()) as ApiResponse;
      if (body.error || !body.query) throw new Error(`維基百科 API 錯誤：${body.error?.info}`);
      return body.query;
    }
    if ((res.status !== 429 && res.status < 500) || attempt === 5) {
      throw new Error(`維基百科回應 HTTP ${res.status}`);
    }
    const wait = Number(res.headers.get("retry-after")) || 5 * 2 ** attempt;
    console.log(`HTTP ${res.status}，${wait} 秒後重試`);
    await sleep(wait * 1000);
  }
}

const targets = loadData().buildings.filter((b) => b.wikipediaTitle);
let failed = false;

for (let i = 0; i < targets.length; i += BATCH_SIZE) {
  const batch = targets.slice(i, i + BATCH_SIZE);
  const query = await fetchPages(batch.map((b) => b.wikipediaTitle!));

  for (const b of batch) {
    // 依序套用正規化、繁簡轉換、重新導向，找到最後的條目名稱
    let title = b.wikipediaTitle!;
    for (const maps of [query.normalized, query.converted, query.redirects]) {
      title = maps?.find((m) => m.from === title)?.to ?? title;
    }
    const page = query.pages.find((p) => p.title === title);
    if (!page || page.missing) {
      console.error(`${b.slug}: 找不到條目「${b.wikipediaTitle}」`);
      failed = true;
      continue;
    }
    const wikidataId = page.pageprops?.wikibase_item;
    if (b.wikidataId && wikidataId !== b.wikidataId) {
      console.error(`${b.slug}: YAML 的 wikidataId 是 ${b.wikidataId}，維基百科是 ${wikidataId}`);
      failed = true;
    }
    const cache = {
      title: page.title,
      url: page.fullurl,
      revision: page.lastrevid,
      wikidataId,
      license: "CC BY-SA 4.0",
      extract: page.extract,
    };
    writeFileSync(join(DATA_DIR, "cache", `${b.slug}.json`), JSON.stringify(cache, null, 2) + "\n");
    console.log(`${b.slug}: 已更新`);
  }
  if (i + BATCH_SIZE < targets.length) await sleep(1000);
}
if (failed) process.exitCode = 1;
