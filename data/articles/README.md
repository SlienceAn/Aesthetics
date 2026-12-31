# 文章

- `wonders/<文明 slug>.md`：文明頁的「奇觀歷史」
- `castles/<文明 slug>.md`：文明頁的「城堡考究」

沒有檔案的文明會顯示「整理中」。奇觀位置的座標寫在 `data/profiles/<文明 slug>.yaml` 的 `wonderMap`，不用等文章。修道院圖鑑的文章在 `data/monasteries/`。

開頭 `---` 之間是欄位（格式見 `data/schema/`），後面是 Markdown 內文：

- `## 標題` 是一節，會自動編號（一、二、三…）並列入章節導覽
- `## 考據｜設計來源` 用全形直線分隔時，以「考據」取代編號
- `### 標題` 是節內小標
