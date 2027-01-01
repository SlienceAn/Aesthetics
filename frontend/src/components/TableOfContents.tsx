"use client";

import type { ArticleSection } from "@/types";
import styles from "./TableOfContents.module.css";
import { useActiveSection } from "./useActiveSection";

type Props = { sections: Pick<ArticleSection, "id" | "label" | "title">[] };

export function TableOfContents({ sections }: Props) {
  const { active, select } = useActiveSection(sections);

  return (
    <nav className={styles.toc} aria-labelledby="toc-title">
      <div className={styles.head}>
        <h2 id="toc-title">章節導覽</h2>
        <span>共 {sections.length} 節</span>
      </div>
      <ol>
        {sections.map(({ id, label, title }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={id === active ? "location" : undefined}
              onClick={() => select(id)}
            >
              <span>{label}</span>
              {title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
