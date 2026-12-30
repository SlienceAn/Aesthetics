import "server-only";
import type { Building, CivilizationDetail, CivilizationSummary } from "@/types";

const BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8080";
const REVALIDATE_SECONDS = 3600;

/** 404 回傳 null，其他錯誤丟出例外。 */
async function get<T>(path: string): Promise<T | null> {
  const res = await fetch(`${BASE_URL}${path}`, { next: { revalidate: REVALIDATE_SECONDS } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${path} 回應 ${res.status}`);
  return res.json() as Promise<T>;
}

async function getList<T>(path: string): Promise<T[]> {
  const items = await get<T[]>(path);
  if (!items) throw new Error(`API ${path} 不存在，請檢查 API_BASE_URL`);
  return items;
}

export const getCivilizations = () => getList<CivilizationSummary>("/api/civilizations");

export const getCivilization = (slug: string) =>
  get<CivilizationDetail>(`/api/civilizations/${encodeURIComponent(slug)}`);

export const getMonasteries = () => getList<Building>("/api/buildings?type=monastery");
