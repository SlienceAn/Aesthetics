import Image from "next/image";
import Link from "next/link";
import styles from "./PrevNext.module.css";

type Item = { href: string; label: string; name: string; image?: string };

export function PrevNext({ previous, next }: { previous: Item; next: Item }) {
  return (
    <nav className={styles.nav} aria-label="上一個與下一個">
      {[previous, next].map((item, index) => (
        <Link key={index} href={item.href}>
          {item.image && <Image src={item.image} alt="" width={48} height={48} unoptimized />}
          <span>
            <small>{item.label}</small>
            <strong>{item.name}</strong>
          </span>
        </Link>
      ))}
    </nav>
  );
}
