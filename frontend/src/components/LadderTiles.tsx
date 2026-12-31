import type { ReactNode } from "react";
import styles from "./LadderTiles.module.css";

type Tile = { label: string; value: ReactNode; note: string };

/** 圖表上方的重點數字。 */
export function LadderTiles({ items }: { items: Tile[] }) {
  return (
    <dl className={styles.tiles}>
      {items.map(({ label, value, note }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            <strong>{value}</strong>
            {note}
          </dd>
        </div>
      ))}
    </dl>
  );
}
