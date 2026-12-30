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
  summary?: string;
}

export interface UniqueTech {
  name: string;
  nameEn: string;
  description: string;
}

export interface UniqueUnit extends UniqueTech {
  icon: string;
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

/** 讀取並驗證一個 YAML；有問題時記錄錯誤並回傳 undefined。 */
function readYaml<T>(path: string, validate: ValidateFunction<T>, errors: string[]): T | undefined {
  if (!path.endsWith(".yaml")) {
    errors.push(`${path}: 只接受 .yaml 檔`);
    return undefined;
  }
  let item: unknown;
  try {
    item = parse(readFileSync(join(DATA_DIR, path), "utf8"));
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

  const buildingSlugs = new Set(buildings.map((b) => b.slug));
  for (const file of readdirSync(join(DATA_DIR, "articles"))) {
    if (file !== "README.md" && !buildingSlugs.has(basename(file, ".md"))) {
      errors.push(`articles/${file}: 找不到對應的建築`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`資料有 ${errors.length} 個錯誤：\n- ${errors.join("\n- ")}`);
  }
  return { civilizations, buildings, profiles };
}
