"use client";

import { useState } from "react";
import type { CivilizationSummary } from "@/types";
import { CivilizationCard } from "./CivilizationCard";
import styles from "./CivilizationSearch.module.css";

export function CivilizationSearch({ civilizations }: { civilizations: CivilizationSummary[] }) {
  const [query, setQuery] = useState("");
  const keyword = query.trim().toLowerCase();
  const results = civilizations.filter((c) =>
    `${c.name} ${c.nameEn}`.toLowerCase().includes(keyword),
  );

  return (
    <>
      <input
        type="search"
        className={styles.input}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="搜尋文明"
        aria-label="搜尋文明"
      />
      <div className="grid">
        {results.map((c) => (
          <CivilizationCard key={c.slug} civilization={c} />
        ))}
      </div>
      <p role="status" className="muted">
        {results.length === 0 && "找不到符合的文明"}
      </p>
    </>
  );
}
