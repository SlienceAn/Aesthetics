import { loadData } from "./data.js";

try {
  const { civilizations, buildings } = loadData();
  console.log(`資料正確：${civilizations.length} 個文明、${buildings.length} 棟建築`);
} catch (e) {
  console.error((e as Error).message);
  process.exitCode = 1;
}
