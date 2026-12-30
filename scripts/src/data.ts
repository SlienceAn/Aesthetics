import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { Ajv2020 } from "ajv/dist/2020.js";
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

function loadDir<T extends { slug: string }>(dir: string, schema: string, errors: string[]): T[] {
  const validate = ajv.compile<T>(
    JSON.parse(readFileSync(join(DATA_DIR, "schema", schema), "utf8")),
  );
  const items: T[] = [];
  for (const file of readdirSync(join(DATA_DIR, dir)).sort()) {
    const label = `${dir}/${file}`;
    if (!file.endsWith(".yaml")) {
      errors.push(`${label}: 只接受 .yaml 檔`);
      continue;
    }
    let item: unknown;
    try {
      item = parse(readFileSync(join(DATA_DIR, dir, file), "utf8"));
    } catch (e) {
      errors.push(`${label}: YAML 語法錯誤：${(e as Error).message}`);
      continue;
    }
    if (!validate(item)) {
      for (const e of validate.errors ?? []) {
        errors.push(`${label}: ${e.instancePath || "/"} ${e.message} ${JSON.stringify(e.params)}`);
      }
      continue;
    }
    // 檔名等於 slug，因此 slug 也不會重複
    if (item.slug !== basename(file, ".yaml")) {
      errors.push(`${label}: slug「${item.slug}」和檔名不一致`);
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

  const intros = new Map<string, string>();
  for (const file of readdirSync(join(DATA_DIR, "intros"))) {
    if (file === "README.md") continue;
    const slug = basename(file, ".md");
    const text = readFileSync(join(DATA_DIR, "intros", file), "utf8").trim();
    if (!civSlugs.has(slug)) errors.push(`intros/${file}: 找不到對應的文明`);
    if (!text) errors.push(`intros/${file}: 內容是空的`);
    intros.set(slug, text);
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
  return { civilizations, buildings, intros };
}
