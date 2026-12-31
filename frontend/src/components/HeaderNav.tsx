"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Header.module.css";

export function HeaderNav() {
  const pathname = usePathname();
  const items = [
    { href: "/", label: "文明總覽", active: pathname === "/" },
    { href: "/monasteries", label: "修道院", active: pathname.startsWith("/monasteries") },
    { href: "/ladder", label: "天梯數據", active: pathname.startsWith("/ladder") },
  ];
  return (
    <nav className={styles.nav} aria-label="主要導覽">
      {items.map(({ href, label, active }) => (
        <Link
          key={href}
          href={href}
          data-active={active}
          aria-current={pathname === href ? "page" : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
