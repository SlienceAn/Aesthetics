"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import styles from "./BottomNav.module.css";
import { LineIcon, type LineIconName } from "./LineIcon";

/** 手機版導覽；電腦版使用 Header。 */
export function BottomNav() {
  const pathname = usePathname();
  const params = useSearchParams();
  const showingVisited = pathname === "/" && params.get("visited") === "yes";
  const items: { href: string; label: string; icon: LineIconName; active: boolean }[] = [
    {
      href: "/",
      label: "文明",
      icon: "castle",
      active: (pathname === "/" && !showingVisited) || pathname.startsWith("/civilizations"),
    },
    {
      href: "/monasteries",
      label: "修道院",
      icon: "church",
      active: pathname.startsWith("/monasteries"),
    },
    { href: "/ladder", label: "天梯", icon: "bars", active: pathname.startsWith("/ladder") },
    { href: "/?visited=yes", label: "已到訪", icon: "pin", active: showingVisited },
  ];
  return (
    <nav className={styles.nav} aria-label="主要導覽">
      {items.map(({ href, label, icon, active }) => (
        <Link key={href} href={href} aria-current={active ? "page" : undefined}>
          <LineIcon name={icon} />
          {label}
        </Link>
      ))}
    </nav>
  );
}
