"use client";

import type { CastleBuilding } from "@/types";
import styles from "./CastleBuildings.module.css";
import { PhotoCredit, RealPhoto } from "./RealPhoto";
import { useActiveSection } from "./useActiveSection";

type Item = Pick<CastleBuilding, "slug" | "name" | "location">;

/** 左側卡片的建築條列，標示目前讀到哪一座。 */
export function BuildingList({
  buildings,
  sections,
}: {
  buildings: Item[];
  /** 建築之後的其他章節，讀到這些章節時不標示任何一座 */
  sections: { id: string }[];
}) {
  const { active, select } = useActiveSection(sections);
  return (
    <nav aria-labelledby="buildings-title">
      <div className={styles.head}>
        <h2 id="buildings-title">用到的建築</h2>
        <span>共 {buildings.length} 座</span>
      </div>
      <ol className={styles.list}>
        {buildings.map(({ slug, name, location }, index) => (
          <li key={slug}>
            <a
              href={`#${slug}`}
              aria-current={slug === active ? "location" : undefined}
              onClick={() => select(slug)}
            >
              <span className={styles.number}>{index + 1}</span>
              <span>
                <strong>{name}</strong>
                {location}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** 手機版文章開頭可左右滑的建築按鈕。 */
export function BuildingChips({ buildings }: { buildings: Item[] }) {
  return (
    <nav className={`mobile-only ${styles.chips}`} aria-label="用到的建築">
      {buildings.map(({ slug, name }, index) => (
        <a key={slug} href={`#${slug}`}>
          <span className={styles.number}>{index + 1}</span>
          {name}
        </a>
      ))}
    </nav>
  );
}

export function BuildingSections({ buildings }: { buildings: CastleBuilding[] }) {
  return buildings.map(({ slug, name, nameEn, location, built, text, likeness, photo }, index) => (
    <section key={slug} id={slug} className={styles.building}>
      <h2>
        <span className={styles.number}>{index + 1}</span>
        {name}
      </h2>
      <p className={styles.facts}>{[nameEn, location, built].filter(Boolean).join(" · ")}</p>
      <div className={styles.body} data-photo={photo !== undefined}>
        <div>
          <p>{text}</p>
          {likeness && (
            <p className={styles.likeness}>
              <strong>遊戲裡像的地方</strong>
              {likeness}
            </p>
          )}
        </div>
        {photo && (
          <figure>
            <div className={styles.photo}>
              <RealPhoto photo={photo} title={name} label={photo.caption} />
            </div>
            <figcaption>
              <PhotoCredit photo={photo} />
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  ));
}
