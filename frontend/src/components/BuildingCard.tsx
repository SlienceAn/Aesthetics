import type { Building } from "@/types";
import styles from "./Card.module.css";

export function BuildingCard({ building: b }: { building: Building }) {
  const image = b.images[0];
  return (
    <article className={styles.card}>
      {image && (
        <>
          {/* 圖片存放位置尚未決定，之後再改用 next/image */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.url} alt={image.alt} className={styles.image} loading="lazy" />
          <p className={`muted ${styles.credit}`}>
            <a href={image.sourceUrl}>{image.author}</a>，{image.license}
          </p>
        </>
      )}
      <h2>{b.name}</h2>
      <p className="muted">
        {b.nameEn}・{b.location}・{b.period}
      </p>
      <p>{b.summary}</p>
    </article>
  );
}
