import Link from "next/link";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <p>
        世界奇觀 Wonders　世紀帝國 II 文明圖鑑，非官方粉絲作品，與 Microsoft / Xbox Game Studios
        無關。遊戲圖像版權屬原權利人　<Link href="/about">關於本站</Link>
      </p>
    </footer>
  );
}
