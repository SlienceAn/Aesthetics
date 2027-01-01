"use client";

import { BottomSheet } from "./BottomSheet";
import styles from "./ChapterDock.module.css";
import { LineIcon } from "./LineIcon";
import { useActiveSection } from "./useActiveSection";

type Props = { sections: { id: string; title: string }[] };

/** 手機版文章底部的章節列，點開可以跳到其他章節。 */
export function ChapterDock({ sections }: Props) {
  const { active, select } = useActiveSection(sections);
  const index = Math.max(0, sections.findIndex(({ id }) => id === active));
  return (
    <div className={`mobile-only ${styles.dock}`} data-chapter-dock>
      <BottomSheet
        title="章節"
        trigger={{
          className: styles.button,
          children: (
            <>
              <LineIcon name="list" size={19} />
              <strong>{sections[index].title}</strong>
              <span>
                {index + 1}/{sections.length}
              </span>
              <LineIcon name="up" size={18} />
            </>
          ),
        }}
      >
        <ol className={styles.list}>
          {sections.map(({ id, title }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                data-close
                aria-current={id === active ? "location" : undefined}
                onClick={() => select(id)}
              >
                {title}
                {id === active && <LineIcon name="check" size={18} />}
              </a>
            </li>
          ))}
        </ol>
      </BottomSheet>
    </div>
  );
}
