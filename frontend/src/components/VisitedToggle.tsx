"use client";

import { toggleVisited, useVisited } from "@/lib/visited";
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
