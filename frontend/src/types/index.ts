import type { components } from "./api";

type Schemas = components["schemas"];

// 後端 API 目前沒有的欄位，由前端直接從 data/ 和 public/images/ 讀取
type CivilizationImages = { castleImage?: string; crest?: string };

export type Building = Schemas["BuildingResponse"];
export type CivilizationSummary = Schemas["CivilizationSummary"] & CivilizationImages;
export type CivilizationDetail = Omit<Schemas["CivilizationDetail"], "uniqueTechs"> &
  CivilizationImages & {
    uniqueTechs: (Schemas["CivilizationDetail"]["uniqueTechs"][number] & {
      age: "castle" | "imperial";
    })[];
    wonderImage?: string;
    wonderMap?: WonderMapData;
    origin?: string;
    emblemNote?: string;
    crestNote?: string;
    /** 特殊單位、特殊科技的考據，key 是英文名 */
    notes?: Record<string, string>;
  };

export type ArticleSection = { id: string; label: string; title: string; html: string };
export type ArticleContent = { sections: ArticleSection[]; minutes: number };

export type Place = { name: string; lat: number; lon: number; href?: string };

export type WonderMapData = {
  /** 「地名，國家」 */
  location: string;
  lat: number;
  lon: number;
  note?: string;
  places?: Place[];
};

/** 現實建築照片的說明與授權，圖片在 public/images/ 的 wonder-photos、monastery-photos 與 castle-photos */
export type Photo = {
  caption: string;
  author: string;
  license: string;
  licenseUrl?: string;
  source: string;
};

export type WonderArticle = {
  name: string;
  nameEn: string;
  subtitle: string;
  status?: string;
  location: string;
  built: string;
  caption?: string;
  photo?: Photo;
  sources: string[];
};

/** 城堡混合的其中一座真實建築 */
export type CastleBuilding = {
  slug: string;
  name: string;
  nameEn?: string;
  location: string;
  built?: string;
  text: string;
  likeness?: string;
  photo?: Photo & { image: string };
};

export type CastleArticle = {
  name: string;
  nameEn?: string;
  subtitle: string;
  location?: string;
  built?: string;
  builder?: string;
  overview?: string;
  intro?: string;
  note?: string;
  buildings?: CastleBuilding[];
  sources: string[];
};

/** [場數, 勝場] */
export type Tally = [number, number];

/** data/ladder.json；cuts 把分數切成 cuts.length + 1 段，maps 的第一項是全部地圖。 */
export type Ladder = {
  from: string;
  to: string;
  cuts: number[];
  maps: { slug: string; name: string; civs: Record<string, Tally[]> }[];
  weeks: { from: string; civs: Record<string, Tally> }[];
};

export type Standing = { slug: string; games: number; winRate: number; pickRate: number };

export type MonasteryCategory = "unique" | "asia" | "europe" | "americas";

export type Monastery = ArticleContent & {
  slug: string;
  order: number;
  name: string;
  nameEn: string;
  category: MonasteryCategory;
  prototype: string;
  place?: string;
  location?: string;
  subtitle?: string;
  wikipedia?: string;
  image?: string;
  photo?: Photo & { image: string };
  civilizations: Pick<CivilizationSummary, "slug" | "name" | "nameEn" | "emblem">[];
  sources?: string[];
};
