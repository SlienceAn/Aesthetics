import Image from "next/image";
import Link from "next/link";
import type { CivilizationSummary } from "@/types";
import styles from "./Card.module.css";

export function CivilizationCard({ civilization: c }: { civilization: CivilizationSummary }) {
  return (
    <Link href={`/civilizations/${c.slug}`} className={styles.card}>
      {c.emblem && <Image src={c.emblem} alt="" width={52} height={52} unoptimized />}
      <h2>{c.name}</h2>
      <p className="muted">{c.nameEn}</p>
      <p>{c.summary ?? c.focus}</p>
    </Link>
  );
}
