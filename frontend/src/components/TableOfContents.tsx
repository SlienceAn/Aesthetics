"use client";

import { useEffect, useRef, useState } from "react";
import type { ArticleSection } from "@/types";
import styles from "./TableOfContents.module.css";

type Props = { sections: Pick<ArticleSection, "id" | "label" | "title">[] };

export function TableOfContents({ sections }: Props) {
  const [active, setActive] = useState(sections[0]?.id);
  // 剛點選的章節。章節很短時捲動位置分不出是哪一節，以點選的為準，直到使用者自己捲動
  const clicked = useRef<string | null>(null);

  // 標示目前讀到的章節：標題已進入畫面上方三分之一的最後一節；捲到底時是最後一節
  useEffect(() => {
    function onScroll() {
      if (clicked.current) return;
      const { scrollHeight } = document.documentElement;
      const atBottom = window.scrollY + window.innerHeight >= scrollHeight - 2;
      const passed = sections.filter(
        ({ id }) =>
          atBottom ||
          (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <
            window.innerHeight / 3,
      );
      setActive((passed.at(-1) ?? sections[0])?.id);
    }
    function clearClicked() {
      clicked.current = null;
    }
    const inputs = ["wheel", "touchmove", "pointerdown", "keydown"];
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    inputs.forEach((type) => window.addEventListener(type, clearClicked, { passive: true }));
    return () => {
      window.removeEventListener("scroll", onScroll);
      inputs.forEach((type) => window.removeEventListener(type, clearClicked));
    };
  }, [sections]);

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
              onClick={() => {
                clicked.current = id;
                setActive(id);
              }}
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
