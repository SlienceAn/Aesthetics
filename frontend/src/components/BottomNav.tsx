"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import styles from "./BottomNav.module.css";
import { Icon } from "./Icon";

/** 手機版導覽；電腦版使用 Header。 */
export function BottomNav() {
  const pathname = usePathname();
  const params = useSearchParams();
  const showingVisited = pathname === "/" && params.get("visited") === "yes";
  const items = [
    { href: "/", label: "總覽", icon: "overview", active: pathname === "/" && !showingVisited },
    {
      href: "/monasteries",
      label: "修道院",
      icon: "monasteries",
      active: pathname.startsWith("/monasteries"),
    },
    { href: "/ladder", label: "天梯", icon: "ladder", active: pathname.startsWith("/ladder") },
    { href: "/random", label: "隨機", icon: "random", active: false },
    { href: "/?visited=yes", label: "已到訪", icon: "visited", active: showingVisited },
  ];
  return (
    <nav className={styles.nav} aria-label="主要導覽">
      {items.map(({ href, label, icon, active }) => (
        <Link
          key={href}
          href={href}
          prefetch={href === "/random" ? false : undefined}
          aria-current={active ? "page" : undefined}
        >
          <Icon name={`nav-${icon}`} width={20} />
          {label}
        </Link>
      ))}
    </nav>
  );
}
