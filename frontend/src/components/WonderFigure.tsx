"use client";

import Image from "next/image";
import { type MouseEvent, useRef, useState } from "react";
import type { WonderPhoto } from "@/types";
import { LineIcon } from "./LineIcon";
import styles from "./WonderFigure.module.css";

type Props = {
  title: string;
  location?: string;
  gameImage?: string;
  gameCaption?: string;
  /** 現實建築的照片；沒有時只顯示遊戲圖 */
  photo?: WonderPhoto & { image: string };
};

/** 奇觀歷史頁的主圖，有照片時可以切換「遊戲／現實」。 */
export function WonderFigure({ title, location, gameImage, gameCaption, photo }: Props) {
  const [view, setView] = useState<"game" | "photo">("game");
  const dialog = useRef<HTMLDialogElement>(null);

  function closeOnBackdrop(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === e.currentTarget) e.currentTarget.close();
  }

  return (
    <figure className={styles.figure} data-has-photo={!!photo}>
      <div className={styles.frame}>
        {photo && view === "photo" ? (
          <button
            type="button"
            className={styles.photo}
            aria-label={`放大${title}的照片`}
            onClick={() => dialog.current?.showModal()}
          >
            <Image
              src={photo.image}
              alt={photo.caption}
              fill
              unoptimized
              onLoad={(e) => {
                // 直式與接近正方形的照片完整顯示，不裁掉塔頂
                const { naturalWidth, naturalHeight, dataset } = e.currentTarget;
                dataset.whole = String(naturalWidth < naturalHeight * 1.2);
              }}
            />
            <span className={styles.expand}>
              <LineIcon name="expand" size={18} />
            </span>
          </button>
        ) : gameImage ? (
          <Image src={gameImage} alt="遊戲中的奇觀" width={346} height={318} unoptimized />
        ) : (
          <p>奇觀圖片整理中</p>
        )}
        {photo && (
          <div className={styles.switch} role="group" aria-label="切換遊戲圖與現實照片">
            {(
              [
                ["game", "遊戲"],
                ["photo", "現實"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={view === value}
                onClick={() => setView(value)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {photo && view === "photo" ? (
        <figcaption>
          {photo.caption}
          <small>
            <Credit photo={photo} />
          </small>
        </figcaption>
      ) : (
        gameImage && <figcaption>{gameCaption ?? "遊戲中的奇觀渲染圖"}</figcaption>
      )}
      {photo && (
        <dialog
          ref={dialog}
          className={styles.lightbox}
          aria-label={`${title}的照片`}
          onClick={closeOnBackdrop}
        >
          <form method="dialog">
            <button aria-label="關閉">
              <LineIcon name="close" />
            </button>
          </form>
          {view === "photo" && (
            // eslint-disable-next-line @next/next/no-img-element -- 依照片原本的比例縮放
            <img src={photo.image} alt={photo.caption} />
          )}
          <p>
            {[title, location].filter(Boolean).join(" · ")}
            <small>
              <Credit photo={photo} />
            </small>
          </p>
        </dialog>
      )}
    </figure>
  );
}

function Credit({ photo }: { photo: WonderPhoto }) {
  return (
    <>
      照片：{photo.author}／
      {photo.licenseUrl ? <a href={photo.licenseUrl}>{photo.license}</a> : photo.license} ·{" "}
      <a href={photo.source}>來源 ↗</a>
    </>
  );
}
