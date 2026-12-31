import Link from "next/link";
import { Fragment } from "react";
import styles from "./Breadcrumb.module.css";

type Props = { items: { label: string; href?: string }[]; aside?: string };

export function Breadcrumb({ items, aside }: Props) {
  return (
    <nav className={styles.breadcrumb} aria-label="所在位置">
      {items.map(({ label, href }, index) => (
        <Fragment key={label}>
          {index > 0 && <span className={styles.separator} aria-hidden="true">／</span>}
          {href ? (
            <Link href={href}>{label}</Link>
          ) : (
            <span aria-current={index === items.length - 1 ? "page" : undefined}>{label}</span>
          )}
        </Fragment>
      ))}
      {aside && <span className={styles.aside}>{aside}</span>}
    </nav>
  );
}
