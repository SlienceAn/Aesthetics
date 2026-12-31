"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./CivilizationHero.module.css";

type Props = { name: string; castleImage?: string; wonderImage?: string; wonder?: string };

export function CivilizationHero({ name, castleImage, wonderImage, wonder }: Props) {
  const [view, setView] = useState<"castle" | "wonder">("castle");
  const current =
    view === "castle"
      ? { image: castleImage, label: "城堡", alt: `${name}的城堡` }
      : { image: wonderImage, label: "奇觀", alt: wonder ?? `${name}的奇觀` };

  return (
    <div className={styles.hero}>
      {current.image ? (
        <Image src={current.image} alt={current.alt} width={480} height={429} unoptimized priority />
      ) : (
        <p>{current.label}圖片整理中</p>
      )}
      <div className={styles.switch} role="group" aria-label="切換圖片">
        {(["castle", "wonder"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            onClick={() => setView(value)}
          >
            {value === "castle" ? "城堡" : "奇觀"}
          </button>
        ))}
      </div>
    </div>
  );
}
