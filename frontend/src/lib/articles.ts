import "server-only";
import { Marked } from "marked";
import { parse } from "yaml";
import type { ArticleContent } from "@/types";

const NUMERALS = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
const CHARACTERS_PER_MINUTE = 400;

const marked = new Marked();

/** 把「--- 欄位 ---＋Markdown」拆成欄位和章節。內容都來自 data/，不處理使用者輸入。 */
export function parseArticle<T>(text: string): T & ArticleContent {
  const match = text.match(/^---\r?\n(.*?)\r?\n---(?:\r?\n|$)(.*)$/s);
  if (!match) throw new Error("文章開頭缺少 --- 欄位區塊");
  const [, fields, body] = match;
  const sections = body
    .split(/^## +/m)
    .slice(1)
    .map((section, index) => {
      const [heading, ...content] = section.split("\n");
      const [first, second] = heading.trim().split("｜");
      return {
        id: `section-${index + 1}`,
        label: second ? first : (NUMERALS[index] ?? String(index + 1)),
        title: second ?? first,
        html: marked.parse(content.join("\n"), { async: false }),
      };
    });
  return {
    ...(parse(fields) as T),
    sections,
    minutes: Math.max(1, Math.round(body.replace(/\s/g, "").length / CHARACTERS_PER_MINUTE)),
  };
}
