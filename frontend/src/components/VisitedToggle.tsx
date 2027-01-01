"use client";

import { toggleVisited, useVisited } from "@/lib/visited";
import { LineIcon } from "./LineIcon";
import styles from "./VisitedToggle.module.css";

export function VisitedToggle({ slug }: { slug: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={useVisited().includes(slug)}
      className={styles.toggle}
      onClick={() => toggleVisited(slug)}
    >
      已到訪
      <span className={styles.track} />
    </button>
  );
}

/** 手機版頁首用的按鈕。 */
export function VisitedButton({ slug }: { slug: string }) {
  const visited = useVisited().includes(slug);
  return (
    <button
      type="button"
      className={styles.button}
      data-visited={visited}
      aria-label={visited ? "已到訪，按一下取消" : undefined}
      onClick={() => toggleVisited(slug)}
    >
      {visited && <LineIcon name="check" size={16} />}
      {visited ? "已到訪" : "標記到訪"}
    </button>
  );
}
