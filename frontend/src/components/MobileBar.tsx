import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LineIcon } from "./LineIcon";
import styles from "./MobileBar.module.css";

type Props = {
  title: string;
  /** 標題是這一頁的 h1 時使用；頁面已有其他 h1 時省略 */
  titleAs?: "h1" | "span";
  subtitle?: string;
  image?: string;
  back?: { href: string; label: string };
  /** 右側的按鈕或文字 */
  children?: ReactNode;
};

/** 手機版每一頁自己的頁首，出現時會取代網站頁首（見 Header.module.css）。 */
export function MobileBar({
  title,
  titleAs: Title = "span",
  subtitle,
  image,
  back,
  children,
}: Props) {
  return (
    <div className={`mobile-only ${styles.bar}`} data-mobile-bar>
      {back && (
        <Link href={back.href} aria-label={back.label} className={styles.back}>
          <LineIcon name="back" />
        </Link>
      )}
      {image && <Image src={image} alt="" width={28} height={28} unoptimized />}
      <Title className={styles.title}>{title}</Title>
      {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      {children && <div className={styles.action}>{children}</div>}
    </div>
  );
}
