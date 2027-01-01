"use client";

import Image from "next/image";
import { useState } from "react";
import type { Photo } from "@/types";
import { Icon } from "./Icon";
import styles from "./MonasteryFigure.module.css";
import { PhotoCredit, PhotoSwitch, type PhotoView, RealPhoto } from "./RealPhoto";

type Props = {
  name: string;
  prototype: string;
  location?: string;
  image?: string;
  photo?: Photo & { image: string };
  /** 中文維基百科網址，沒有照片時顯示 */
  wikipediaUrl?: string;
};

/** 修道院頁的主圖：電腦版遊戲與現實並排，手機版用按鈕切換。 */
export function MonasteryFigure({ name, prototype, location, image, photo, wikipediaUrl }: Props) {
  const [view, setView] = useState<PhotoView>("game");

  return (
    <div className={styles.compare} data-view={view}>
      <figure data-side="game">
        <div className={styles.model}>
          {image && (
            <Image
              src={image}
              alt={`遊戲中的${name}修道院`}
              width={279}
              height={278}
              unoptimized
            />
          )}
        </div>
        <figcaption>遊戲內模型　{name}修道院</figcaption>
      </figure>
      <span className={styles.arrow} aria-hidden="true">
        →
      </span>
      <figure data-side="photo">
        {photo ? (
          <div className={styles.photo}>
            <RealPhoto photo={photo} title={prototype} label={photo.caption} />
          </div>
        ) : (
          <div className={styles.empty}>
            <Icon name="wonder" width={34} />
            <strong>{prototype}</strong>
            <span>現實建築照片整理中</span>
            {wikipediaUrl && <a href={wikipediaUrl}>在維基百科查看 ↗</a>}
          </div>
        )}
        <figcaption>
          {photo ? (
            <>
              現實建築　{photo.caption}
              <PhotoCredit photo={photo} />
            </>
          ) : (
            <>現實建築　{[prototype, location].filter(Boolean).join("，")}</>
          )}
        </figcaption>
      </figure>
      {photo && (
        <div className={styles.switch}>
          <PhotoSwitch view={view} onChange={setView} />
        </div>
      )}
    </div>
  );
}
