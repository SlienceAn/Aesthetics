import Image from "next/image";
import Link from "next/link";
import styles from "./PrevNext.module.css";

type Item = { href: string; label: string; name: string; image?: string };

type Props = {
  previous: Item;
  next: Item;
  /** 圖片加上圓形外框 */
  framed?: boolean;
};

export function PrevNext({ previous, next, framed }: Props) {
  return (
    <nav className={styles.nav} aria-label="上一個與下一個">
      {[previous, next].map((item, index) => (
        <Link key={index} href={item.href}>
          {item.image && (
            <Image
              src={item.image}
              alt=""
              width={48}
              height={48}
              unoptimized
              className={framed ? styles.framed : undefined}
            />
          )}
          <span>
            <small className="desktop-only">{item.label}</small>
            <small className="mobile-only">{index === 0 ? "上一個" : "下一個"}</small>
            <strong>{item.name}</strong>
          </span>
        </Link>
      ))}
    </nav>
  );
}
