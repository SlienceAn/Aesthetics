"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MONASTERY_CATEGORIES, monasteryCategoryLabel } from "@/lib/monasteries";
import type { Monastery } from "@/types";
import { Icon } from "./Icon";
import styles from "./MonasteryExplorer.module.css";

type Summary = Pick<
  Monastery,
  "slug" | "name" | "nameEn" | "category" | "prototype" | "place" | "image" | "civilizations"
>;

const MAX_EMBLEMS = 5;
const MAX_NAMES = 4;

export function MonasteryExplorer({ monasteries }: { monasteries: Summary[] }) {
  const router = useRouter();
  const [category, setCategory] = useState("");
  const results = monasteries.filter((m) => !category || m.category === category);

  function openRandom() {
    const { slug } = results[Math.floor(Math.random() * results.length)];
    router.push(`/monasteries/${slug}`);
  }

  return (
    <>
      <h1 className="visually-hidden">修道院圖鑑</h1>

      <div className={styles.filters}>
        {[{ value: "", label: "全部" }, ...MONASTERY_CATEGORIES].map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className="pill"
            aria-pressed={category === value}
            onClick={() => setCategory(value)}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          className={`button button-outline ${styles.random}`}
          onClick={openRandom}
        >
          <Icon name="dice-brown" width={18} />
          隨機一款
        </button>
      </div>

      <div className={styles.grid}>
        {results.map((m) => (
          <MonasteryCard key={m.slug} monastery={m} />
        ))}
      </div>
    </>
  );
}

function MonasteryCard({ monastery: m }: { monastery: Summary }) {
  const { civilizations } = m;
  return (
    <Link href={`/monasteries/${m.slug}`} className={styles.card}>
      <div className={styles.media}>
        {m.image && (
          <Image src={m.image} alt="" width={212} height={212} unoptimized />
        )}
      </div>
      <div className={styles.body}>
        <h2>
          {m.name} <small lang="en">{m.nameEn}</small>
        </h2>
        <span className={styles.category}>{monasteryCategoryLabel(m.category)}</span>
        <p className={styles.prototype}>
          <Icon name="wonder" width={16} />
          <span>原型</span>
          <span className={styles.prototypeName}>
            {[m.prototype, m.place].filter(Boolean).join(" · ")}
          </span>
        </p>
        <div className={styles.civilizations}>
          <span className={styles.emblems}>
            {civilizations
              .slice(0, MAX_EMBLEMS)
              .map(
                (c) =>
                  c.emblem && (
                    <Image key={c.slug} src={c.emblem} alt="" width={30} height={30} unoptimized />
                  ),
              )}
          </span>
          {civilizations.length > MAX_NAMES
            ? `共 ${civilizations.length} 個文明`
            : civilizations.map((c) => c.name).join("・")}
        </div>
      </div>
    </Link>
  );
}
