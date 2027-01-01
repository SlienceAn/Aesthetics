# 文章

- `wonders/<文明 slug>.md`：文明頁的「奇觀歷史」
- `castles/<文明 slug>.md`：文明頁的「城堡考究」
- `about.md`：「關於本站」頁，裡面的英文聲明是 Microsoft 規定要放的，不要刪改

沒有檔案的文明會顯示「整理中」。奇觀位置的座標寫在 `data/profiles/<文明 slug>.yaml` 的 `wonderMap`，不用等文章。修道院圖鑑的文章在 `data/monasteries/`。

`wonders/` 的 `photo` 是現實建築的照片，填了頁面才會出現「遊戲／現實」切換。圖片放在 `frontend/public/images/wonder-photos/<文明 slug>.webp`，說明、攝影者、授權與來源寫在 `photo` 裡，兩者要一起有。修道院的 `photo` 寫法相同，圖片放在 `frontend/public/images/monastery-photos/<風格 slug>.webp`。

`castles/` 有真實原型時填 `buildings`（只有一座也填），頁面左邊會條列、右邊逐座介紹，內文只寫補充的章節。每座的 `photo` 寫法同上，圖片放在 `frontend/public/images/castle-photos/<建築 slug>.webp`。

開頭 `---` 之間是欄位（格式見 `data/schema/`），後面是 Markdown 內文：

- `## 標題` 是一節，會自動編號（一、二、三…）並列入章節導覽
- `## 考據｜設計來源` 用全形直線分隔時，以「考據」取代編號
- `### 標題` 是節內小標
