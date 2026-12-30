# Aesthetics

從建築認識各個文明。

資料單向流動：`data/` 的 YAML → PostgreSQL → 後端 API → 前端。
**不要直接修改資料庫**，每次匯入都會用 YAML 完整取代內容。

| 資料夾 | 內容 | 部署 |
| --- | --- | --- |
| `frontend/` | Next.js、TypeScript | Vercel |
| `backend/` | Spring Boot、JPA、Flyway | Railway / Render |
| `data/` | YAML 真相來源 | 由 GitHub Actions 匯入 |
| `scripts/` | `check-data`、`import-to-db`、`sync`、`sync-civs` | 不部署 |

## 本機啟動

需要 Node.js 22、Java 21、Docker。以下指令都從專案根目錄執行。

1. 啟動資料庫：`docker compose up -d db`
2. 啟動後端，資料表會自動建立：`cd backend && ./mvnw spring-boot:run`
3. 另開終端機匯入資料：

   ```bash
   cd scripts && npm ci && DATABASE_URL=postgres://aesthetics:aesthetics@localhost:5432/aesthetics npm run import-to-db
   ```

4. 啟動前端：`cd frontend && npm ci && npm run dev`，開啟 <http://localhost:3000>

後端測試（`cd backend && ./mvnw verify`）也需要資料庫。

## 新增資料

1. 在 `data/buildings/` 新增 `<slug>.yaml`，檔名要和 `slug` 相同，欄位見 `data/schema/`。文明用下面的 `sync-civs` 產生。
2. 在 `scripts/` 執行 `npm run check-data`。
3. 可選：執行 `npm run sync`，抓取維基百科摘要到 `data/cache/`，並核對 Wikidata ID。

新增建築類型時，修改 `data/schema/building.schema.json` 的 `type`。

### 文明資料

在 `scripts/` 執行，可一次指定多個文明：

```bash
npm run sync-civs -- ethiopians
```

腳本從 [aoe2techtree](https://github.com/SiegeEngineers/aoe2techtree) 的固定版本抓取加成、特殊單位、特殊科技和圖示，產生 `data/civilizations/<slug>.yaml` 與 `frontend/public/aoe2/`，**不要手改這些檔案**。遊戲更新時，修改 `scripts/src/sync-civs.ts` 的 `COMMIT` 再重跑。

每個文明還要有自己寫的 `data/profiles/<slug>.yaml`（洲別、奇觀、介紹），重跑腳本不會被覆蓋。

遊戲內容屬於 Microsoft，授權說明見 `frontend/public/aoe2/NOTICE.txt`。

## API

- `GET /api/civilizations`
- `GET /api/civilizations/{slug}`
- `GET /api/buildings?type=monastery`
- `GET /v3/api-docs`：OpenAPI
- `GET /actuator/health`：健康檢查

API 格式改變後，啟動後端並在 `frontend/` 執行 `npm run types:gen` 更新型別。

## 部署

- **前端**：Vercel 的 Root Directory 設為 `frontend`，並設定 `API_BASE_URL`。
- **後端**：Root Directory 設為 `backend`，使用 `Dockerfile`，並設定 `SPRING_DATASOURCE_URL`（`jdbc:postgresql://…`）、`SPRING_DATASOURCE_USERNAME`、`SPRING_DATASOURCE_PASSWORD`。
- **資料匯入**：後端第一次部署完成後，在 GitHub 設定 secret `DATABASE_URL`（`postgres://…`）和 variable `IMPORT_ENABLED=true`。之後 `main` 的 `data/` 有變更就會自動匯入，也可以手動執行。

前端會快取 API 回應 1 小時，所以資料更新後不會立刻出現。
