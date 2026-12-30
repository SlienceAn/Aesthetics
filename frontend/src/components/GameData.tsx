import Image from "next/image";
import type { CivilizationDetail } from "@/types";
import styles from "./GameData.module.css";

/** 《世紀帝國 II》的文明加成、特殊單位與特殊科技；沒有資料的區塊不顯示。 */
export function GameData({ civilization: c }: { civilization: CivilizationDetail }) {
  return (
    <>
      {c.bonuses.length > 0 && (
        <section className={styles.section}>
          <h2>文明加成</h2>
          <ul>
            {c.bonuses.map((bonus) => (
              <li key={bonus}>{bonus}</li>
            ))}
          </ul>
        </section>
      )}
      {c.teamBonus && (
        <section className={styles.section}>
          <h2>團隊加成</h2>
          <p>{c.teamBonus}</p>
        </section>
      )}
      {c.uniqueUnits.length > 0 && (
        <section className={styles.section}>
          <h2>特殊單位</h2>
          <ul className={styles.items}>
            {c.uniqueUnits.map((unit) => (
              <li key={unit.nameEn}>
                <Image src={unit.icon} alt="" width={48} height={48} unoptimized />
                <div>
                  <strong>{unit.name}</strong> <span className="muted">{unit.nameEn}</span>
                  <p>{unit.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {c.uniqueTechs.length > 0 && (
        <section className={styles.section}>
          <h2>特殊科技</h2>
          <ul className={styles.items}>
            {c.uniqueTechs.map((tech) => (
              <li key={tech.nameEn}>
                <div>
                  <strong>{tech.name}</strong> <span className="muted">{tech.nameEn}</span>
                  <p>{tech.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
