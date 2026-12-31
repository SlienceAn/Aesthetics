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

export type WonderArticle = {
  name: string;
  nameEn: string;
  subtitle: string;
  status?: string;
  location: string;
  built: string;
  caption?: string;
  sources: string[];
};

export type CastleArticle = {
  name: string;
  nameEn: string;
  subtitle: string;
  location: string;
  built: string;
  builder?: string;
  overview?: string;
  intro?: string;
  note?: string;
  sources: string[];
};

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
  civilizations: Pick<CivilizationSummary, "slug" | "name" | "nameEn" | "emblem">[];
  sources?: string[];
};
