# Aesthetics

從建築認識各個文明。

所有內容都放在 `data/` 的 YAML。**目前前端在 build 時直接讀 YAML**（`frontend/src/lib/data.ts`），不需要後端和資料庫。

後端先保留，供之後開發 API 使用：YAML → PostgreSQL → 後端 API。回傳格式和前端目前讀到的相同，要切換時改寫 `data.ts` 即可，但 build 時後端必須開著。**不要直接修改資料庫**，每次匯入都會用 YAML 完整取代內容。

| 資料夾 | 內容 | 部署 |
| --- | --- | --- |
| `frontend/` | Next.js、TypeScript | Vercel |
| `backend/` | Spring Boot、JPA、Flyway | Railway / Render |
| `data/` | YAML 真相來源 | 前端 build 時讀取 |
| `scripts/` | `check-data`、`import-to-db`、`sync`、`sync-civs`、`sync-ladder` | 不部署 |

## 本機啟動

只需要 Node.js 22 和 pnpm 10 以上：

```bash
cd frontend && pnpm install && pnpm dev
```

開啟 <http://localhost:3000>。修改 YAML 後重新整理頁面就會更新。

### 後端（選用）

需要另外安裝 Java 21、Docker。以下指令都從專案根目錄執行。

1. 啟動資料庫：`docker compose up -d db`
2. 啟動後端，資料表會自動建立：`cd backend && ./mvnw spring-boot:run`
3. 另開終端機匯入資料：

   ```bash
   cd scripts && pnpm install && DATABASE_URL=postgres://aesthetics:aesthetics@localhost:5432/aesthetics pnpm import-to-db
   ```

後端測試（`cd backend && ./mvnw verify`）也需要資料庫。

## 新增資料

1. 在 `data/buildings/` 新增 `<slug>.yaml`（目前只供後端使用，網站不顯示），檔名要和 `slug` 相同，欄位見 `data/schema/`。文明用下面的 `sync-civs` 產生。
2. 在 `scripts/` 執行 `pnpm check-data`。
3. 可選：執行 `pnpm sync`，抓取維基百科摘要到 `data/cache/`，並核對 Wikidata ID。

新增建築類型時，修改 `data/schema/building.schema.json` 的 `type`。

### 文明資料

在 `scripts/` 執行，可一次指定多個文明；不指定時更新已有的全部文明：

```bash
pnpm sync-civs ethiopians
```

腳本從 [aoe2techtree](https://github.com/SiegeEngineers/aoe2techtree) 的固定版本抓取加成、特殊單位、特殊科技和圖示，產生 `data/civilizations/<slug>.yaml` 與 `frontend/public/aoe2/`，**不要手改這些檔案**。遊戲更新時，修改 `scripts/src/sync-civs.ts` 的 `COMMIT` 再重跑。

每個文明還要有自己寫的 `data/profiles/<slug>.yaml`（洲別、奇觀、一句話介紹、圖徽與紋章考據等），重跑腳本不會被覆蓋。

### 天梯數據

在 `scripts/` 執行，從 [aoestats.io](https://aoestats.io/) 抓取最近 90 天的勝率與使用率，產生 `data/ladder.json`：

```bash
pnpm sync-ladder
```

約需 30 秒。**不要手改這個檔案**，網站不會自動更新，要更新時重跑再推送。出現沒有中文名的地圖時，補到 `scripts/src/sync-ladder.ts` 的 `MAP_NAMES`。

### 文章與圖片

| 內容 | 檔案 |
| --- | --- |
| 奇觀歷史 | `data/articles/wonders/<文明>.md` |
| 城堡考究 | `data/articles/castles/<文明>.md` |
| 城堡用到的建築照片 | `frontend/public/images/castle-photos/<建築>.webp` |
| 修道院圖鑑 | `data/monasteries/<風格>.md` |
| 奇觀圖、城堡圖、紋章 | `frontend/public/images/{wonders,castles,crests}/<文明>.webp` |
| 網站圖示 | `frontend/src/app/icon.svg`（另有 `favicon.ico`、`apple-icon.png`） |
| 分享預覽圖 | build 時自動產生，版面在 `frontend/src/app/**/opengraph-image.tsx` |
| 修道院圖 | `frontend/public/images/monasteries/<風格>.webp` |

放進檔案就會顯示，不用改程式；沒有的會顯示「整理中」或留空。文章寫法見 `data/articles/README.md`。

遊戲內容屬於 Microsoft，授權說明見 `frontend/public/aoe2/NOTICE.txt` 和 `frontend/public/images/NOTICE.txt`。

## API

- `GET /api/civilizations`
- `GET /api/civilizations/{slug}`
- `GET /api/buildings?type=monastery`
- `GET /v3/api-docs`：OpenAPI
- `GET /actuator/health`：健康檢查

API 格式改變後，啟動後端並在 `frontend/` 執行 `pnpm types:gen` 更新型別。

## 部署

- **前端**：Vercel 的 Root Directory 設為 `frontend`，並保持允許讀取 Root Directory 以外的檔案（預設開啟），因為 build 時要讀 `data/`。資料更新後要重新部署。
- **後端**（選用）：Root Directory 設為 `backend`，使用 `Dockerfile`，並設定 `SPRING_DATASOURCE_URL`（`jdbc:postgresql://…`）、`SPRING_DATASOURCE_USERNAME`、`SPRING_DATASOURCE_PASSWORD`。
- **資料匯入**（搭配後端）：後端第一次部署完成後，在 GitHub 設定 secret `DATABASE_URL`（`postgres://…`）和 variable `IMPORT_ENABLED=true`。之後 `main` 的 `data/` 有變更就會自動匯入，也可以手動執行。
