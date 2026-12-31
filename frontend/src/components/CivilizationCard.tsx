"use client";

import Image from "next/image";
import Link from "next/link";
import { regionLabel } from "@/lib/regions";
import type { CivilizationSummary } from "@/types";
import styles from "./CivilizationCard.module.css";
import { Icon } from "./Icon";

type Props = { civilization: CivilizationSummary; visited: boolean };

export function CivilizationCard({ civilization: c, visited }: Props) {
  const region = regionLabel(c.region);
  return (
    <Link href={`/civilizations/${c.slug}`} className={styles.card}>
      <div className={styles.media}>
        {c.crest && (
          <Image
            src={c.crest}
            alt=""
            width={128}
            height={128}
            unoptimized
            className={styles.watermark}
          />
        )}
        {c.castleImage && (
          <Image
            src={c.castleImage}
            alt=""
            width={227}
            height={203}
            unoptimized
            className={styles.castle}
          />
        )}
        {c.emblem && (
          <Image
            src={c.emblem}
            alt=""
            width={46}
            height={46}
            unoptimized
            className={styles.emblem}
          />
        )}
        {visited && <span className={styles.stamp}>已到訪</span>}
      </div>
      <div className={styles.body}>
        <h2 className={styles.title}>
          {c.name} <small lang="en">{c.nameEn}</small>
        </h2>
        <div className={styles.tags}>
          {region && <span className={styles.region}>{region}</span>}
          {c.focus && <span>{c.focus}</span>}
        </div>
        <p className={styles.wonder}>
          <Icon name="wonder" width={16} />
          <span>奇觀</span>
          <span className={styles.wonderName}>{c.wonder ?? "整理中"}</span>
        </p>
      </div>
    </Link>
  );
}
