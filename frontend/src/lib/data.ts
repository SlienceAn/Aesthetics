import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import type { Building, CivilizationDetail, CivilizationSummary } from "@/types";

// 目前在 build 時直接讀 data/ 的 YAML，回傳格式和後端 API 相同。
// 之後改用後端時，只要把這個檔案換成呼叫 API。
// 資料內容由 scripts 的 check-data 檢查，這裡不重複驗證。
const DATA_DIR = join(process.cwd(), "../data");

type CivilizationFile = Pick<CivilizationDetail, "slug" | "name" | "nameEn"> &
  Partial<
    Pick<
      CivilizationDetail,
      "emblem" | "focus" | "bonuses" | "teamBonus" | "uniqueUnits" | "uniqueTechs"
    >
  >;
type ProfileFile = Pick<CivilizationDetail, "region" | "wonder" | "summary">;
type BuildingFile = Omit<Building, "civilizationSlug" | "images"> & {
  civilization: string;
  images?: Building["images"];
};

const read = <T>(path: string) => parse(readFileSync(join(DATA_DIR, path), "utf8")) as T;

const readDir = <T>(dir: string) =>
  readdirSync(join(DATA_DIR, dir))
    .filter((file) => file.endsWith(".yaml"))
    .map((file) => read<T>(`${dir}/${file}`));

const byNameEn = (a: { nameEn: string }, b: { nameEn: string }) =>
  a.nameEn.localeCompare(b.nameEn, "en");

function getBuildings(): Building[] {
  return readDir<BuildingFile>("buildings")
    .map((b) => ({
      slug: b.slug,
      civilizationSlug: b.civilization,
      name: b.name,
      nameEn: b.nameEn,
      type: b.type,
      location: b.location,
      period: b.period,
      summary: b.summary,
      wikidataId: b.wikidataId,
      images: b.images ?? [],
    }))
    .sort(byNameEn);
}

function getDetails(): CivilizationDetail[] {
  const buildings = getBuildings();
  return readDir<CivilizationFile>("civilizations")
    .map((c) => ({
      bonuses: [],
      uniqueUnits: [],
      uniqueTechs: [],
      ...c,
      ...read<ProfileFile>(`profiles/${c.slug}.yaml`),
      buildings: buildings.filter((b) => b.civilizationSlug === c.slug),
    }))
    .sort(byNameEn);
}

export async function getCivilizations(): Promise<CivilizationSummary[]> {
  return getDetails().map(({ slug, name, nameEn, emblem, focus, region, wonder, uniqueUnits }) => ({
    slug,
    name,
    nameEn,
    emblem,
    focus,
    region,
    wonder,
    uniqueUnitNames: uniqueUnits.flatMap((u) => [u.name, u.nameEn]),
  }));
}

/** 找不到時回傳 null。 */
export async function getCivilization(slug: string): Promise<CivilizationDetail | null> {
  return getDetails().find((c) => c.slug === slug) ?? null;
}

export async function getMonasteries(): Promise<Building[]> {
  return getBuildings().filter((b) => b.type === "monastery");
}
