// 從 aoe2techtree 產生 data/civilizations/<slug>.yaml 與圖示。
// 用法：pnpm sync-civs ethiopians；不指定文明時，更新 data/civilizations/ 已有的全部文明。
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { stringify } from "yaml";
import { type Civilization, DATA_DIR, PUBLIC_DIR } from "./data.js";

// 固定版本（遊戲更新 188329）。要更新資料時改這裡，再重跑並檢查差異。
const COMMIT = "e56728e76b7d08301fba7b18d5f16bc8554c109a";
const BASE_URL = `https://raw.githubusercontent.com/SiegeEngineers/aoe2techtree/${COMMIT}`;
const CASTLE_ID = 82;
const AGES: Record<number, "castle" | "imperial"> = { 3: "castle", 4: "imperial" };
const HELP_ID_OFFSET = 79000; // 與 aoe2techtree 的 js/main.js 相同

interface TechTreeData {
  civs: Record<string, { name_string_id: number; help_string_id: number }>;
}
interface TreeNode {
  node_id: number;
  building_id: number;
  link_id: number | null;
  node_type: string | null;
  name: string;
  name_string_id: number;
  help_string_id: number;
  picture_index: number;
  age_id: number;
}

async function download(path: string): Promise<Response> {
  const res = await fetch(`${BASE_URL}/${path}`);
  if (!res.ok) throw new Error(`下載 ${path} 失敗：HTTP ${res.status}`);
  return res;
}
const downloadJson = async <T>(path: string) => (await (await download(path)).json()) as T;

function lookup(strings: Record<string, string>, id: number): string {
  const text = strings[id];
  if (!text) throw new Error(`找不到文字 ${id}`);
  return text.replaceAll("<br>", "").trim();
}

/** 遊戲會在一句話中間斷行，合併成一行；殘留標記代表格式不如預期。 */
function clean(text: string): string {
  const result = text.replace(/\s*\n\s*/g, "").trim();
  if (!result || /[<>‹›•]/.test(result)) throw new Error(`無法解析文字：${JSON.stringify(text)}`);
  return result;
}

/** 格式：定位、• 加成…、<b>特殊單位</b>、<b>特殊科技</b>、<b>團隊加成</b> */
function parseCivText(text: string) {
  const sections = text.split(/<b>.*?<\/b>/s);
  if (sections.length !== 4) throw new Error(`說明應有 4 段，實際 ${sections.length} 段`);
  const [focus, ...bonuses] = sections[0].split("•").map(clean);
  if (bonuses.length === 0) throw new Error("找不到文明加成");
  return { focus, bonuses, teamBonus: clean(sections[3]) };
}

/** 格式：第一行是「生產／研究 <b>名稱</b>」，接著是說明，單位後面還有 <i>升級</i> 與數值。 */
function parseDescription(text: string): string {
  const newline = text.indexOf("\n");
  if (newline < 0) throw new Error(`找不到說明：${text}`);
  return clean(text.slice(newline).split("<i>")[0]);
}

const args = process.argv.slice(2);
const slugs =
  args.length > 0
    ? args
    : readdirSync(join(DATA_DIR, "civilizations")).map((file) => basename(file, ".yaml"));

// 主遊戲與 Chronicles 資料片分開存放，圖示共用
const SOURCES = [
  { dir: "data", techCount: 2 },
  { dir: "chronicles/data", techCount: 4 },
];
const sources = await Promise.all(
  SOURCES.map(async (source) => ({
    ...source,
    data: await downloadJson<TechTreeData>(`${source.dir}/data.json`),
    strings: await downloadJson<Record<string, string>>(`${source.dir}/locales/tw/strings.json`),
  })),
);

async function buildCivilization(slug: string) {
  const isMatch = (name: string) => name.toLowerCase() === slug;
  const source = sources.find(({ data }) => Object.keys(data.civs).some(isMatch));
  if (!source) throw new Error("aoe2techtree 沒有這個文明");
  const { dir, techCount, data, strings } = source;
  const [nameEn, civ] = Object.entries(data.civs).find(([name]) => isMatch(name))!;
  const tree = await downloadJson<{ units_techs: TreeNode[] }>(
    `${dir}/trees/${nameEn.toUpperCase()}.json`,
  );

  const icons = new Map<string, Buffer>();
  const addIcon = async (source: string, target: string) => {
    icons.set(target, Buffer.from(await (await download(source)).arrayBuffer()));
    return target;
  };
  const describe = (node: TreeNode) => ({
    name: clean(lookup(strings, node.name_string_id)),
    nameEn: node.name,
    description: parseDescription(lookup(strings, node.help_string_id - HELP_ID_OFFSET)),
  });

  const units = tree.units_techs.filter((n) => n.node_type === "UniqueUnit");
  const unitIds = new Set(units.map((n) => n.node_id));
  // 精銳版會連到原版，只保留原版
  const baseUnits = units.filter((n) => n.link_id === null || !unitIds.has(n.link_id));
  // Chronicles 的政策也標成 UniqueTech，但不在城堡研發，遊戲說明也沒列為特殊科技
  const techs = tree.units_techs.filter(
    (n) => n.node_type === "UniqueTech" && n.building_id === CASTLE_ID,
  );
  if (baseUnits.length === 0 || techs.length !== techCount) {
    throw new Error(`特殊單位 ${baseUnits.length} 個、特殊科技 ${techs.length} 個，不符預期`);
  }

  const uniqueUnits: (ReturnType<typeof describe> & { icon: string })[] = [];
  for (const node of baseUnits) {
    // 同一單位可在兩種建築訓練時（例如答剌罕騎兵：城堡與馬廄），科技樹會列兩次
    if (uniqueUnits.some((u) => u.nameEn === describe(node).nameEn)) continue;
    const file = `${node.picture_index}.png`;
    uniqueUnits.push({ ...describe(node), icon: await addIcon(`img/Unit/${file}`, `/aoe2/units/${file}`) });
  }
  const civilization: Civilization = {
    slug,
    name: clean(lookup(strings, civ.name_string_id)),
    nameEn,
    emblem: await addIcon(`img/Civs/${slug}.png`, `/aoe2/civs/${slug}.png`),
    ...parseCivText(lookup(strings, civ.help_string_id)),
    uniqueUnits,
    uniqueTechs: techs.map((node) => {
      const age = AGES[node.age_id];
      if (!age) throw new Error(`${node.name} 的時代 ${node.age_id} 不符預期`);
      return { ...describe(node), age };
    }),
  };
  return { civilization, icons };
}

// 全部解析成功才寫檔，避免留下不完整的資料
const results: Awaited<ReturnType<typeof buildCivilization>>[] = [];
const errors: string[] = [];
const BATCH_SIZE = 8;
for (let i = 0; i < slugs.length; i += BATCH_SIZE) {
  await Promise.all(
    slugs.slice(i, i + BATCH_SIZE).map(async (slug) => {
      try {
        results.push(await buildCivilization(slug));
      } catch (e) {
        errors.push(`${slug}: ${(e as Error).message}`);
      }
    }),
  );
}
if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
for (const { civilization, icons } of results) {
  for (const [target, content] of icons) {
    const file = join(PUBLIC_DIR, target);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
  const header = `# 由 sync-civs 產生，請勿手改。來源：aoe2techtree ${COMMIT.slice(0, 7)}\n`;
  writeFileSync(
    join(DATA_DIR, "civilizations", `${civilization.slug}.yaml`),
    header + stringify(civilization, { lineWidth: 0 }),
  );
  console.log(`${civilization.slug}: 已更新`);
}
