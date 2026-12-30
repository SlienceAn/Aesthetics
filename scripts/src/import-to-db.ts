// 用 YAML 完整取代資料庫內容。資料表由後端的 Flyway 建立，要先啟動過後端。
import pg from "pg";
import { loadData } from "./data.js";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("請設定 DATABASE_URL，格式見 scripts/.env.example");
  process.exit(1);
}

const { civilizations, buildings, profiles } = loadData();
if (civilizations.length === 0) {
  console.error("沒有任何文明資料，為避免清空資料庫已停止");
  process.exit(1);
}

const client = new pg.Client({ connectionString });
await client.connect();
try {
  // 全部在同一個 transaction，失敗時會保留舊資料
  await client.query("BEGIN");
  await client.query("DELETE FROM building_image");
  await client.query("DELETE FROM building");
  await client.query("DELETE FROM civilization_bonus");
  await client.query("DELETE FROM unique_unit");
  await client.query("DELETE FROM unique_tech");
  await client.query("DELETE FROM civilization");
  for (const c of civilizations) {
    const profile = profiles.get(c.slug);
    await client.query(
      `INSERT INTO civilization (slug, name, name_en, summary, emblem, focus, team_bonus, region, wonder)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        c.slug, c.name, c.nameEn, profile?.summary, c.emblem, c.focus, c.teamBonus,
        profile?.region, profile?.wonder,
      ],
    );
    for (const [position, text] of (c.bonuses ?? []).entries()) {
      await client.query(
        "INSERT INTO civilization_bonus (civilization_slug, position, text) VALUES ($1, $2, $3)",
        [c.slug, position, text],
      );
    }
    for (const [position, u] of (c.uniqueUnits ?? []).entries()) {
      await client.query(
        `INSERT INTO unique_unit (civilization_slug, position, name, name_en, description, icon)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [c.slug, position, u.name, u.nameEn, u.description, u.icon],
      );
    }
    for (const [position, t] of (c.uniqueTechs ?? []).entries()) {
      await client.query(
        `INSERT INTO unique_tech (civilization_slug, position, name, name_en, description)
         VALUES ($1, $2, $3, $4, $5)`,
        [c.slug, position, t.name, t.nameEn, t.description],
      );
    }
  }
  for (const b of buildings) {
    await client.query(
      `INSERT INTO building
         (slug, civilization_slug, name, name_en, type, location, period, summary, wikidata_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [b.slug, b.civilization, b.name, b.nameEn, b.type, b.location, b.period, b.summary, b.wikidataId ?? null],
    );
    for (const [position, i] of (b.images ?? []).entries()) {
      await client.query(
        `INSERT INTO building_image (building_slug, position, url, alt, author, license, source_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [b.slug, position, i.url, i.alt, i.author, i.license, i.sourceUrl],
      );
    }
  }
  await client.query("COMMIT");
  console.log(`已匯入 ${civilizations.length} 個文明、${buildings.length} 棟建築`);
} catch (e) {
  await client.query("ROLLBACK").catch(() => {});
  throw e;
} finally {
  await client.end();
}
