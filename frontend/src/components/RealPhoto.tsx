"use client";

import Image from "next/image";
import { type MouseEvent, useRef } from "react";
import type { Photo } from "@/types";
import { LineIcon } from "./LineIcon";
import styles from "./RealPhoto.module.css";

export type PhotoView = "game" | "photo";

type Props = { photo: Photo & { image: string }; title: string; label: string };

/** 填滿外框的現實照片，點了開全螢幕大圖；外框要設 position: relative。 */
export function RealPhoto({ photo, title, label }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  function closeOnBackdrop(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === e.currentTarget) e.currentTarget.close();
  }

  return (
    <>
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
        {/* eslint-disable-next-line @next/next/no-img-element -- 依照片原本的比例縮放 */}
        <img src={photo.image} alt={photo.caption} loading="lazy" />
        <p>
          {label}
          <PhotoCredit photo={photo} />
        </p>
      </dialog>
    </>
  );
}

export function PhotoCredit({ photo }: { photo: Photo }) {
  return (
    <small className={styles.credit}>
      照片：{photo.author}／
      {photo.licenseUrl ? <a href={photo.licenseUrl}>{photo.license}</a> : photo.license} ·{" "}
      <a href={photo.source}>來源 ↗</a>
    </small>
  );
}

export function PhotoSwitch({
  view,
  onChange,
}: {
  view: PhotoView;
  onChange: (view: PhotoView) => void;
}) {
  return (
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
          onClick={() => onChange(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
