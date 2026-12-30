import Link from "next/link";
import type { CivilizationSummary } from "@/types";
import styles from "./Card.module.css";

export function CivilizationCard({ civilization: c }: { civilization: CivilizationSummary }) {
  return (
    <Link href={`/civilizations/${c.slug}`} className={styles.card}>
      <h2>{c.name}</h2>
      <p className="muted">{c.nameEn}</p>
      <p>{c.summary}</p>
    </Link>
  );
}
