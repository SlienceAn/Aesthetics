"use client";

import { useVisited } from "@/lib/visited";
import styles from "./Header.module.css";

export function VisitedProgress({ slugs }: { slugs: string[] }) {
  const visited = useVisited();
  const count = slugs.filter((slug) => visited.includes(slug)).length;
  const ratio = slugs.length > 0 ? count / slugs.length : 0;
  return (
    <div className={styles.visited}>
      <svg width="38" height="38" viewBox="0 0 38 38" fill="none" aria-hidden="true">
        <circle cx="19" cy="19" r="15" stroke="var(--color-border-soft)" strokeWidth="3.4" />
        {count > 0 && (
          <circle
            cx="19"
            cy="19"
            r="15"
            pathLength="1"
            stroke="var(--color-accent)"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeDasharray={`${ratio} 1`}
            transform="rotate(-90 19 19)"
          />
        )}
      </svg>
      <span>
        已到訪{" "}
        <strong>
          {count} / {slugs.length}
        </strong>
      </span>
    </div>
  );
}
