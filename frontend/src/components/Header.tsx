import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { HeaderNav } from "./HeaderNav";
import styles from "./Header.module.css";
import { Icon } from "./Icon";
import { VisitedSummary } from "./VisitedSummary";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          <span className={styles.logo}>
            <Icon name="logo" width={26} />
          </span>
          <span className={styles.name}>世界奇觀</span>
          <span className={styles.nameEn}>WONDERS</span>
        </Link>
        <HeaderNav />
        <div className={styles.tools}>
          <Form action="/" role="search" className={styles.search}>
            <Icon name="search-header" width={19} />
            <input
              type="search"
              name="q"
              placeholder="搜尋文明、奇觀…"
              aria-label="搜尋文明、奇觀"
              autoComplete="off"
            />
          </Form>
          <Suspense>
            <VisitedSummary />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
