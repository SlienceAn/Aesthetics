import "server-only";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { cache } from "react";
import { parse } from "yaml";
import type {
  Building,
  CastleArticle,
  CivilizationDetail,
  CivilizationSummary,
  Ladder,
  Monastery,
  Photo,
  WonderArticle,
} from "@/types";
import { parseArticle } from "./articles";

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
type ProfileFile = Pick<
  CivilizationDetail,
  "region" | "wonder" | "wonderMap" | "summary" | "origin" | "emblemNote" | "crestNote" | "notes"
>;
type BuildingFile = Omit<Building, "civilizationSlug" | "images"> & {
  civilization: string;
  images?: Building["images"];
};

type MonasteryFile = Omit<Monastery, "slug" | "image" | "civilizations" | "sections" | "minutes"> & {
  civilizations: string[];
};

const read = <T>(path: string) => parse(readFileSync(join(DATA_DIR, path), "utf8")) as T;

const readDir = <T>(dir: string) =>
  readdirSync(join(DATA_DIR, dir))
    .filter((file) => file.endsWith(".yaml"))
    .map((file) => read<T>(`${dir}/${file}`));

type PhotoKind = "wonder-photos" | "monastery-photos" | "castle-photos";

/** 圖片放在 public/images/<kind>/<slug>.webp；檔案不存在時回傳 undefined。 */
function findImage(
  kind: "castles" | "crests" | "wonders" | "monasteries" | PhotoKind,
  slug: string,
) {
  const path = `/images/${kind}/${slug}.webp`;
  return existsSync(join(process.cwd(), "public", path)) ? path : undefined;
}

/** 欄位與圖片都有時才顯示照片。 */
function withImage(photo: Photo | undefined, kind: PhotoKind, slug: string) {
  const image = findImage(kind, slug);
  return photo && image ? { ...photo, image } : undefined;
}

/** 讀取 Markdown 文章；沒有檔案時回傳 null。 */
function readArticle<T>(path: string) {
  const file = join(DATA_DIR, path);
  return existsSync(file) ? parseArticle<T>(readFileSync(file, "utf8")) : null;
}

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

const getDetails = cache((): CivilizationDetail[] => {
  const buildings = getBuildings();
  return readDir<CivilizationFile>("civilizations")
    .map((c) => ({
      bonuses: [],
      uniqueUnits: [],
      uniqueTechs: [],
      ...c,
      ...read<ProfileFile>(`profiles/${c.slug}.yaml`),
      buildings: buildings.filter((b) => b.civilizationSlug === c.slug),
      castleImage: findImage("castles", c.slug),
      crest: findImage("crests", c.slug),
      wonderImage: findImage("wonders", c.slug),
    }))
    .sort(byNameEn);
});

export async function getCivilizations(): Promise<CivilizationSummary[]> {
  return getDetails().map(({ uniqueUnits, ...c }) => ({
    slug: c.slug,
    name: c.name,
    nameEn: c.nameEn,
    emblem: c.emblem,
    focus: c.focus,
    region: c.region,
    wonder: c.wonder,
    castleImage: c.castleImage,
    crest: c.crest,
    uniqueUnitNames: uniqueUnits.flatMap((u) => [u.name, u.nameEn]),
  }));
}

/** 找不到時回傳 null。 */
export async function getCivilization(slug: string): Promise<CivilizationDetail | null> {
  return getDetails().find((c) => c.slug === slug) ?? null;
}

/** 同一地區、依英文名稱排列的前後文明，頭尾相接。 */
export async function getNeighbors(slug: string) {
  const current = getDetails().find((c) => c.slug === slug);
  const group = getDetails().filter((c) => c.region === current?.region);
  const index = group.findIndex((c) => c.slug === slug);
  return {
    previous: group[(index - 1 + group.length) % group.length],
    next: group[(index + 1) % group.length],
  };
}

/** 尚未撰寫時回傳 null。 */
export async function getWonderArticle(slug: string) {
  const article = readArticle<WonderArticle>(`articles/wonders/${slug}.md`);
  return article && { ...article, photo: withImage(article.photo, "wonder-photos", slug) };
}

/** 尚未撰寫時回傳 null。 */
export async function getCastleArticle(slug: string) {
  const article = readArticle<CastleArticle>(`articles/castles/${slug}.md`);
  return (
    article && {
      ...article,
      buildings: article.buildings?.map((building) => ({
        ...building,
        photo: withImage(building.photo, "castle-photos", building.slug),
      })),
    }
  );
}

/** 其他有座標的奇觀，顯示在奇觀位置地圖上。 */
export async function getOtherWonderPlaces(slug: string) {
  return getDetails().flatMap(({ slug: other, wonder, wonderMap }) => {
    if (other === slug || !wonder || !wonderMap) return [];
    const { lat, lon } = wonderMap;
    return [{ name: wonder, lat, lon, href: `/civilizations/${other}/history` }];
  });
}

/** 關於本站，包含 Microsoft Game Content Usage Rules 要求的聲明。 */
export async function getAbout() {
  return readArticle<{ title: string; subtitle: string }>("articles/about.md")!;
}

/** 天梯數據，由 scripts 的 sync-ladder 產生。 */
export const getLadder = cache(
  async () => JSON.parse(readFileSync(join(DATA_DIR, "ladder.json"), "utf8")) as Ladder,
);

/** 依圖鑑順序排列。 */
export const getMonasteries = cache(async (): Promise<Monastery[]> => {
  const details = getDetails();
  return readdirSync(join(DATA_DIR, "monasteries"))
    .map((file) => {
      const slug = file.replace(/\.md$/, "");
      const { civilizations, ...article } = readArticle<MonasteryFile>(`monasteries/${file}`)!;
      return {
        ...article,
        slug,
        image: findImage("monasteries", slug),
        photo: withImage(article.photo, "monastery-photos", slug),
        civilizations: details
          .filter((c) => civilizations.includes(c.slug))
          .map(({ slug, name, nameEn, emblem }) => ({ slug, name, nameEn, emblem })),
      };
    })
    .sort((a, b) => a.order - b.order);
});
