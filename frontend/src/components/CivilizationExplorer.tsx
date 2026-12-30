"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { REGIONS, regionLabel } from "@/lib/regions";
import { useVisited } from "@/lib/visited";
import type { CivilizationSummary } from "@/types";
import { CivilizationCard } from "./CivilizationCard";
import styles from "./CivilizationExplorer.module.css";
import { Icon } from "./Icon";

// 遊戲把定位寫成「弓兵與步兵文明」這類文字，用關鍵字分類
const TYPES = ["步兵", "弓兵", "騎兵", "駱駝", "大象", "攻城", "火藥", "僧侶", "防禦", "海軍"];

function matchesType(focus: string | undefined, type: string) {
  // 「馬騎弓兵」「弓箭手」也算弓兵
  const text = (focus ?? "").replaceAll("弓箭手", "弓兵");
  return text.includes(type);
}

function matchesQuery(c: CivilizationSummary, query: string) {
  return [c.name, c.nameEn, c.wonder ?? "", ...c.uniqueUnitNames]
    .join("\n")
    .toLowerCase()
    .includes(query.toLowerCase());
}

type Props = { civilizations: CivilizationSummary[] };

export function CivilizationExplorer({ civilizations }: Props) {
  return <CivilizationExplorerView civilizations={civilizations} params={useSearchParams()} />;
}

export function CivilizationExplorerView({
  civilizations,
  params,
}: Props & { params: URLSearchParams | null }) {
  const visited = useVisited();
  const input = useRef<HTMLInputElement>(null);

  // 篩選狀態都放在網址，可以直接分享
  const query = (params?.get("q") ?? "").trim();
  const region = params?.get("region") ?? "";
  const type = params?.get("type") ?? "";
  const sort = params?.get("sort") ?? "";
  const visitedFilter = params?.get("visited") ?? "";

  // 從頁首搜尋或上一頁改變關鍵字時同步輸入框；使用者正在輸入時不干擾
  useEffect(() => {
    if (input.current && document.activeElement !== input.current) input.current.value = query;
  }, [query]);

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const search = next.toString();
    window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname);
  }

  function setQuery(value: string) {
    if (input.current) input.current.value = value;
    update({ q: value });
  }

  function clearAll() {
    if (input.current) input.current.value = "";
    update({ q: "", region: "", type: "", visited: "" });
  }

  const results = civilizations
    .filter(
      (c) =>
        matchesQuery(c, query) &&
        (!region || c.region === region) &&
        (!type || matchesType(c.focus, type)) &&
        (!visitedFilter || visited.includes(c.slug) === (visitedFilter === "yes")),
    )
    .sort((a, b) =>
      sort === "en" ? a.nameEn.localeCompare(b.nameEn, "en") : a.name.localeCompare(b.name, "zh-Hant-TW"),
    );

  const applied = [
    query && { key: "q", label: `關鍵字「${query}」` },
    region && { key: "region", label: `地區：${regionLabel(region) ?? region}` },
    type && { key: "type", label: `分類：${type}` },
    visitedFilter && {
      key: "visited",
      label: visitedFilter === "yes" ? "只看已到訪" : "只看未到訪",
    },
  ].filter((item) => !!item);

  const suggestions = civilizations
    .slice(0, 2)
    .flatMap((c) => [c.name, c.wonder, c.uniqueUnitNames[1]])
    .filter((text) => text !== undefined);
  const wonderCount = civilizations.filter((c) => c.wonder).length;
  const visitedCount = civilizations.filter((c) => visited.includes(c.slug)).length;

  return (
    <>
      <div className={styles.intro}>
        <div>
          <h1>文明總覽</h1>
          <p className="muted">
            {civilizations.length} 個文明的奇觀、城堡與遊戲資訊——查加成，也讀建築史。
          </p>
        </div>
        <dl className={styles.stats}>
          <div>
            <dt>文明</dt>
            <dd>{civilizations.length}</dd>
          </div>
          <div>
            <dt>奇觀</dt>
            <dd>{wonderCount}</dd>
          </div>
          <div>
            <dt>已到訪</dt>
            <dd>{visitedCount}</dd>
          </div>
        </dl>
      </div>

      <section className={styles.panel} aria-label="搜尋與篩選">
        <div className={styles.fields}>
          <label className={styles.search}>
            <Icon name="search" width={18} height={19} />
            <input
              ref={input}
              type="search"
              defaultValue={query}
              placeholder="搜尋文明、奇觀、獨特單位…"
              aria-label="搜尋文明、奇觀、獨特單位"
              autoComplete="off"
              onChange={(e) => {
                // 注音等輸入法選字完成前不搜尋
                if (!(e.nativeEvent as InputEvent).isComposing) update({ q: e.target.value });
              }}
              onCompositionEnd={(e) => update({ q: e.currentTarget.value })}
            />
            {query && (
              <button type="button" aria-label="清除搜尋文字" onClick={() => setQuery("")}>
                ✕
              </button>
            )}
          </label>
          <label className={styles.select}>
            <span>分類</span>
            <select value={type} onChange={(e) => update({ type: e.target.value })}>
              <option value="">全部</option>
              {TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className={styles.select}>
            <span>排序</span>
            <select value={sort} onChange={(e) => update({ sort: e.target.value })}>
              <option value="">名稱</option>
              <option value="en">英文</option>
            </select>
          </label>
          <Link href="/random" prefetch={false} className={`button ${styles.random}`}>
            <Icon name="dice" width={18} />
            隨機探索
          </Link>
        </div>

        <div className={styles.filters}>
          {[{ value: "", label: "全部" }, ...REGIONS].map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className="pill"
              aria-pressed={region === value}
              onClick={() => update({ region: value })}
            >
              {label}
            </button>
          ))}
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={visitedFilter === "no"}
              onChange={(e) => update({ visited: e.target.checked ? "no" : "" })}
            />
            只看未到訪
          </label>
          <p className={styles.count} role="status">
            {applied.length > 0 ? "找到" : "共"} <strong>{results.length}</strong> 個文明
          </p>
        </div>

        {applied.length > 0 && (
          <div className={styles.applied}>
            <span>已套用篩選</span>
            {applied.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                aria-label={`移除 ${label}`}
                onClick={() => (key === "q" ? setQuery("") : update({ [key]: "" }))}
              >
                {label} ✕
              </button>
            ))}
            <button type="button" className={styles.clear} onClick={clearAll}>
              清除全部
            </button>
          </div>
        )}
      </section>

      {results.length > 0 ? (
        <div className={styles.grid}>
          {results.map((c) => (
            <CivilizationCard key={c.slug} civilization={c} visited={visited.includes(c.slug)} />
          ))}
        </div>
      ) : (
        <section className={styles.empty}>
          <span className={styles.emptyIcon}>
            <Icon name="search-large" width={34} />
          </span>
          <h2>{query ? `找不到符合「${query}」的文明` : "沒有符合篩選條件的文明"}</h2>
          <p className="muted">可以搜尋文明名、奇觀名或獨特單位名，試試下面這些：</p>
          <div className={styles.suggestions}>
            {suggestions.map((text) => (
              <button
                key={text}
                type="button"
                className="pill"
                onClick={() => {
                  clearAll();
                  setQuery(text);
                }}
              >
                {text}
              </button>
            ))}
          </div>
          <div className={styles.actions}>
            <button type="button" className="button" onClick={clearAll}>
              清除搜尋與篩選
            </button>
            <Link href="/random" prefetch={false} className="button button-outline">
              <Icon name="dice-brown" width={18} />
              隨機看一個文明
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
