"use client";

import { type ComponentProps, type MouseEvent, type ReactNode, useRef } from "react";
import styles from "./BottomSheet.module.css";
import { LineIcon } from "./LineIcon";

type Props = {
  title: string;
  /** 打開面板的按鈕 */
  trigger: Omit<ComponentProps<"button">, "type" | "onClick"> & { "data-applied"?: boolean };
  /** 點了要關閉面板的按鈕或連結加上 data-close */
  children: ReactNode;
};

/** 手機版從底部升起的面板。 */
export function BottomSheet({ title, trigger, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  function onClick(e: MouseEvent<HTMLDialogElement>) {
    // 點到面板外的遮罩時，事件目標是 dialog 本身
    const target = e.target as Element;
    if (target === e.currentTarget || target.closest("[data-close]")) e.currentTarget.close();
  }

  return (
    <>
      <button
        {...trigger}
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      />
      <dialog ref={dialog} className={styles.sheet} aria-label={title} onClick={onClick}>
        <div className={styles.body}>
          <div className={styles.head}>
            <h2>{title}</h2>
            <button type="button" aria-label="關閉" data-close>
              <LineIcon name="close" />
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}
