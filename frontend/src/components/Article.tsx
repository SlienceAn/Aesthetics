import styles from "./Article.module.css";
import type { ArticleSection } from "@/types";

type Fact = {
  label?: string;
  /** 電腦版不顯示標籤、手機版表格需要標籤時使用 */
  mobileLabel?: string;
  value: string;
  success?: boolean;
};

type Props = {
  title: React.ReactNode;
  titleAs?: "h1" | "h2";
  subtitle?: string;
  facts?: Fact[];
  /** 標題和正文之間的圖片或提示 */
  lead?: React.ReactNode;
  /** 沒有 html 的章節顯示「整理中」 */
  sections: (Omit<ArticleSection, "label" | "html"> & { label?: string; html?: string })[];
  sources?: string[];
  sourcesLabel?: string;
  /** 正文之後、出處之前的內容 */
  children?: React.ReactNode;
};

export function Article({
  title,
  titleAs: Title = "h2",
  subtitle,
  facts = [],
  lead,
  sections,
  sources = [],
  sourcesLabel = "出處",
  children,
}: Props) {
  return (
    <article className={styles.article}>
      <Title className={styles.title}>{title}</Title>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      {facts.length > 0 && (
        <ul className={styles.facts}>
          {facts.map(({ label, mobileLabel, value, success }) => (
            <li
              key={label ?? value}
              data-success={success}
              className={label || mobileLabel ? undefined : "desktop-only"}
            >
              {label && <span>{label} </span>}
              {mobileLabel && <span className="mobile-only">{mobileLabel}</span>}
              <span>{value}</span>
            </li>
          ))}
        </ul>
      )}
      {lead}
      {sections.map(({ id, label, title, html }) => (
        <section key={id} id={id} className={styles.section}>
          <SectionHeading label={label} title={title} />
          {html === undefined ? (
            <ArticlePlaceholder>整理中</ArticlePlaceholder>
          ) : (
            <div className={styles.prose} dangerouslySetInnerHTML={{ __html: html }} />
          )}
        </section>
      ))}
      {children}
      {sources.length > 0 && (
        <p id="sources" className={styles.sources}>
          {sourcesLabel}：{sources.join(" · ")}
        </p>
      )}
    </article>
  );
}

export function SectionHeading({ label, title }: { label?: string; title: string }) {
  return (
    <h2 className={styles.heading}>
      {label && <span>{label}</span>} {title}
    </h2>
  );
}

/** 還沒有文章時的內容 */
export function ArticlePlaceholder({ children }: { children: React.ReactNode }) {
  return <p className={styles.placeholder}>{children}</p>;
}
