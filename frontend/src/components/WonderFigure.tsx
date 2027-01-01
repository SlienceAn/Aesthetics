"use client";

import Image from "next/image";
import { useState } from "react";
import type { Photo } from "@/types";
import { PhotoCredit, PhotoSwitch, type PhotoView, RealPhoto } from "./RealPhoto";
import styles from "./WonderFigure.module.css";

type Props = {
  title: string;
  location?: string;
  gameImage?: string;
  gameCaption?: string;
  /** 現實建築的照片；沒有時只顯示遊戲圖 */
  photo?: Photo & { image: string };
};

/** 奇觀歷史頁的主圖，有照片時可以切換「遊戲／現實」。 */
export function WonderFigure({ title, location, gameImage, gameCaption, photo }: Props) {
  const [view, setView] = useState<PhotoView>("game");

  return (
    <figure className={styles.figure} data-has-photo={!!photo}>
      <div className={styles.frame}>
        {photo && view === "photo" ? (
          <RealPhoto
            photo={photo}
            title={title}
            label={[title, location].filter(Boolean).join(" · ")}
          />
        ) : gameImage ? (
          <Image src={gameImage} alt="遊戲中的奇觀" width={346} height={318} unoptimized />
        ) : (
          <p>奇觀圖片整理中</p>
        )}
        {photo && <PhotoSwitch view={view} onChange={setView} />}
      </div>
      {photo && view === "photo" ? (
        <figcaption>
          {photo.caption}
          <PhotoCredit photo={photo} />
        </figcaption>
      ) : (
        gameImage && <figcaption>{gameCaption ?? "遊戲中的奇觀渲染圖"}</figcaption>
      )}
    </figure>
  );
}
