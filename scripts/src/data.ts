import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { Ajv2020, type ValidateFunction } from "ajv/dist/2020.js";
import { parse } from "yaml";

export const DATA_DIR = join(import.meta.dirname, "../../data");
export const PUBLIC_DIR = join(import.meta.dirname, "../../frontend/public");

export interface Civilization {
  slug: string;
  name: string;
  nameEn: string;
  emblem?: string;
  focus?: string;
  bonuses?: string[];
  teamBonus?: string;
  uniqueUnits?: UniqueUnit[];
  uniqueTechs?: UniqueTech[];
}

export interface Profile {
  region: string;
  wonder?: string;
  wonderMap?: { location: string; lat: number; lon: number };
  summary?: string;
  origin?: string;
  emblemNote?: string;
  crestNote?: string;
  notes?: Record<string, string>;
}

interface GameItem {
  name: string;
  nameEn: string;
  description: string;
}

export interface UniqueTech extends GameItem {
  age: "castle" | "imperial";
}

export interface UniqueUnit extends GameItem {
  icon: string;
}

interface Monastery {
  order: number;
  civilizations: string[];
  photo?: object;
}

/** data/ladder.json；[場數, 勝場]，cuts 把分數切成 cuts.length + 1 段。 */
export interface Ladder {
  from: string;
  to: string;
  cuts: number[];
  maps: { slug: string; name: string; civs: Record<string, [number, number][]> }[];
  weeks: { from: string; civs: Record<string, [number, number]> }[];
}

export interface BuildingImage {
  url: string;
  alt: string;
  author: string;
  license: string;
  sourceUrl: string;
}

export interface Building {
  slug: string;
  civilization: string;
  name: string;
  nameEn: string;
  type: string;
  location: string;
  period: string;
  summary: string;
  wikidataId?: string;
  wikipediaTitle?: string;
  images?: BuildingImage[];
}

const ajv = new Ajv2020({ allErrors: true });

function compile<T>(schema: string) {
  return ajv.compile<T>(JSON.parse(readFileSync(join(DATA_DIR, "schema", schema), "utf8")));
}

/** 照片的說明欄位與圖片檔要一起有。 */
function checkPhoto(path: string, photo: object | undefined, image: string, errors: string[]) {
  const hasFile = existsSync(join(PUBLIC_DIR, image));
  if (photo && !hasFile) errors.push(`${path}: 有 photo 但缺少 public/${image}`);
  if (!photo && hasFile) errors.push(`${path}: 有 public/${image} 但缺少 photo 欄位`);
}

/** 讀取並驗證一個 YAML，或 Markdown 開頭的 YAML；有問題時記錄錯誤並回傳 undefined。 */
function readYaml<T>(
  path: string,
  validate: ValidateFunction<T>,
  errors: string[],
  ext: ".yaml" | ".md" = ".yaml",
): T | undefined {
  if (!path.endsWith(ext)) {
    errors.push(`${path}: 只接受 ${ext} 檔`);
    return undefined;
  }
  let item: unknown;
  try {
    const text = readFileSync(join(DATA_DIR, path), "utf8");
    const yaml = ext === ".md" ? text.match(/^---\r?\n(.*?)\r?\n---(\r?\n|$)/s)?.[1] : text;
    if (yaml === undefined) throw new Error("開頭缺少 --- 欄位區塊");
    item = parse(yaml);
  } catch (e) {
    errors.push(`${path}: YAML 語法錯誤：${(e as Error).message}`);
    return undefined;
  }
  if (validate(item)) return item;
  for (const e of validate.errors ?? []) {
    errors.push(`${path}: ${e.instancePath || "/"} ${e.message} ${JSON.stringify(e.params)}`);
  }
  return undefined;
}

function loadDir<T extends { slug: string }>(dir: string, schema: string, errors: string[]): T[] {
  const validate = compile<T>(schema);
  const items: T[] = [];
  for (const file of readdirSync(join(DATA_DIR, dir)).sort()) {
    const item = readYaml(`${dir}/${file}`, validate, errors);
    if (!item) continue;
    // 檔名等於 slug，因此 slug 也不會重複
    if (item.slug !== basename(file, ".yaml")) {
      errors.push(`${dir}/${file}: slug「${item.slug}」和檔名不一致`);
    }
    items.push(item);
  }
  return items;
}

/** 讀取並檢查全部資料；有任何錯誤就列出後丟出例外。 */
export function loadData() {
  const errors: string[] = [];
  const civilizations = loadDir<Civilization>("civilizations", "civilization.schema.json", errors);
  const buildings = loadDir<Building>("buildings", "building.schema.json", errors);

  const civSlugs = new Set(civilizations.map((c) => c.slug));
  for (const b of buildings) {
    if (!civSlugs.has(b.civilization)) {
      errors.push(`buildings/${b.slug}.yaml: 找不到文明「${b.civilization}」`);
    }
  }

  for (const c of civilizations) {
    for (const icon of [c.emblem, ...(c.uniqueUnits ?? []).map((u) => u.icon)]) {
      if (icon && !existsSync(join(PUBLIC_DIR, icon))) {
        errors.push(`civilizations/${c.slug}.yaml: 找不到圖示 frontend/public${icon}`);
      }
    }
  }

  const profiles = new Map<string, Profile>();
  const validateProfile = compile<Profile>("profile.schema.json");
  for (const file of readdirSync(join(DATA_DIR, "profiles")).sort()) {
    const profile = readYaml(`profiles/${file}`, validateProfile, errors);
    if (!profile) continue;
    const slug = basename(file, ".yaml");
    if (!civSlugs.has(slug)) errors.push(`profiles/${file}: 找不到對應的文明`);
    profiles.set(slug, profile);
  }
  for (const slug of civSlugs) {
    if (!profiles.has(slug)) errors.push(`civilizations/${slug}.yaml: 缺少 profiles/${slug}.yaml`);
  }

  for (const c of civilizations) {
    const items = [...(c.uniqueUnits ?? []), ...(c.uniqueTechs ?? [])];
    const names = new Set(items.map((i) => i.nameEn));
    if (names.size !== items.length) errors.push(`civilizations/${c.slug}.yaml: 單位或科技重複`);
    for (const key of Object.keys(profiles.get(c.slug)?.notes ?? {})) {
      if (!names.has(key)) errors.push(`profiles/${c.slug}.yaml: notes 找不到單位或科技「${key}」`);
    }
  }

  for (const [dir, schema] of [
    ["wonders", "wonder-article.schema.json"],
    ["castles", "castle-article.schema.json"],
  ]) {
    const validate = compile<{
      photo?: object;
      buildings?: { slug: string; photo?: object }[];
    }>(schema);
    for (const file of readdirSync(join(DATA_DIR, "articles", dir)).sort()) {
      const path = `articles/${dir}/${file}`;
      const article = readYaml(path, validate, errors, ".md");
      const slug = basename(file, ".md");
      if (!civSlugs.has(slug)) errors.push(`${path}: 找不到對應的文明`);
      if (!article) continue;
      const buildings = article.buildings ?? [];
      if (new Set(buildings.map((b) => b.slug)).size !== buildings.length) {
        errors.push(`${path}: buildings 的 slug 重複`);
      }
      for (const b of buildings) {
        checkPhoto(path, b.photo, `images/castle-photos/${b.slug}.webp`, errors);
      }
      if (dir !== "wonders") continue;
      checkPhoto(path, article.photo, `images/wonder-photos/${slug}.webp`, errors);
    }
  }

  const monasteries: Monastery[] = [];
  const validateMonastery = compile<Monastery>("monastery.schema.json");
  for (const file of readdirSync(join(DATA_DIR, "monasteries")).sort()) {
    const path = `monasteries/${file}`;
    const monastery = readYaml(path, validateMonastery, errors, ".md");
    if (!monastery) continue;
    checkPhoto(path, monastery.photo, `images/monastery-photos/${basename(file, ".md")}.webp`, errors);
    for (const slug of monastery.civilizations) {
      if (!civSlugs.has(slug)) errors.push(`${path}: 找不到文明「${slug}」`);
      if (monasteries.some((m) => m.civilizations.includes(slug))) {
        errors.push(`${path}: 文明「${slug}」已屬於其他風格`);
      }
    }
    if (monasteries.some((m) => m.order === monastery.order)) {
      errors.push(`${path}: order ${monastery.order} 重複`);
    }
    monasteries.push(monastery);
  }

  const validateLadder = compile<Ladder>("ladder.schema.json");
  const ladder: unknown = JSON.parse(readFileSync(join(DATA_DIR, "ladder.json"), "utf8"));
  if (validateLadder(ladder)) {
    if (ladder.maps[0].slug !== "all") errors.push("ladder.json: 第一張地圖必須是 all");
    for (const { slug: map, civs } of ladder.maps) {
      for (const [slug, buckets] of Object.entries(civs)) {
        if (buckets.length !== ladder.cuts.length + 1) {
          errors.push(`ladder.json: ${map} 的「${slug}」分數段數量不對`);
        }
      }
    }
    const slugs = new Set([...ladder.maps, ...ladder.weeks].flatMap((m) => Object.keys(m.civs)));
    for (const slug of slugs) {
      if (!civSlugs.has(slug)) errors.push(`ladder.json: 找不到文明「${slug}」`);
    }
  } else {
    for (const e of validateLadder.errors ?? []) {
      errors.push(`ladder.json: ${e.instancePath || "/"} ${e.message}`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`資料有 ${errors.length} 個錯誤：\n- ${errors.join("\n- ")}`);
  }
  return { civilizations, buildings, profiles, monasteries };
}
