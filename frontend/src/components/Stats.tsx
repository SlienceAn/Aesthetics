import styles from "./Stats.module.css";

/** 頁面標題右側的統計數字。 */
export function Stats({ items }: { items: { label: string; value: number }[] }) {
  return (
    <dl className={styles.stats}>
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
