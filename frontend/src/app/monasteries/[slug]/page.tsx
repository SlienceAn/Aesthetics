import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Article, ArticlePlaceholder, SectionHeading } from "@/components/Article";
import layout from "@/components/ArticleLayout.module.css";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ChapterDock } from "@/components/ChapterDock";
import { Icon } from "@/components/Icon";
import { MobileBar } from "@/components/MobileBar";
import { PrevNext } from "@/components/PrevNext";
import { getMonasteries } from "@/lib/data";
import { MONASTERY_CATEGORIES, monasteryCategoryLabel } from "@/lib/monasteries";
import styles from "./page.module.css";

type Props = PageProps<"/monasteries/[slug]">;

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getMonasteries()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const monastery = (await getMonasteries()).find((m) => m.slug === slug);
  if (!monastery) notFound();
  return {
    title: `${monastery.name}修道院`,
    description: `現實原型：${monastery.prototype}`,
  };
}

export default async function MonasteryPage({ params }: Props) {
  const { slug } = await params;
  const monasteries = await getMonasteries();
  const index = monasteries.findIndex((m) => m.slug === slug);
  if (index < 0) notFound();
  const m = monasteries[index];
  const count = monasteries.length;
  const previous = monasteries[(index - 1 + count) % count];
  const next = monasteries[(index + 1) % count];
  const category = monasteryCategoryLabel(m.category);
  const location = m.location ?? m.place;
  const hasArticle = m.sections.length > 0;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <>
      <MobileBar
        title={m.name}
        subtitle={`${index + 1} / ${count}`}
        back={{ href: "/monasteries", label: "回到修道院圖鑑" }}
      />
      <Breadcrumb
        items={[
          { label: "修道院圖鑑", href: "/monasteries" },
          { label: category },
          { label: m.name },
        ]}
        aside={`建築風格 ${pad(index + 1)} / ${count}`}
      />
      <div className={`${layout.layout} ${layout.asideLeft} ${layout.articleFirst}`}>
        <nav className={styles.list} aria-label="全部風格">
          <div className={styles.listHead}>
            <h2>全部風格</h2>
            <span>{count} 款</span>
          </div>
          {MONASTERY_CATEGORIES.map(({ value, label }) => {
            const group = monasteries.filter((item) => item.category === value);
            return (
              <section key={value}>
                <h3>
                  {label} · {group.length}
                </h3>
                <ul>
                  {group.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={`/monasteries/${item.slug}`}
                        aria-current={item.slug === slug ? "page" : undefined}
                      >
                        {item.image && (
                          <Image src={item.image} alt="" width={34} height={34} unoptimized />
                        )}
                        {item.name}
                        {value === "unique" && <small>專屬</small>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </nav>

        <Article
          title={
            <>
              <span className="desktop-only">{m.name}</span>
              <span className="mobile-only">{m.prototype}</span>
            </>
          }
          titleAs="h1"
          subtitle={[m.nameEn, m.subtitle].filter(Boolean).join(" · ")}
          facts={[
            {
              label: "分類",
              value: m.category === "unique" ? category : `${category} · 地區風格`,
            },
            { label: "現實原型", value: m.prototype },
            ...(location ? [{ label: "地點", value: location }] : []),
            ...(hasArticle ? [{ value: "完整文章", success: true }] : [{ value: "文章整理中" }]),
          ]}
          lead={
            <div className={styles.compare}>
              <figure>
                <div className={styles.model}>
                  {m.image && (
                    <Image
                      src={m.image}
                      alt={`遊戲中的${m.name}修道院`}
                      width={279}
                      height={278}
                      unoptimized
                    />
                  )}
                </div>
                <figcaption>遊戲內模型　{m.name}修道院</figcaption>
              </figure>
              <span className={`desktop-only ${styles.arrow}`} aria-hidden="true">
                →
              </span>
              <figure className="desktop-only">
                <div className={styles.photo}>
                  <Icon name="wonder" width={34} />
                  <strong>{m.prototype}</strong>
                  <span>現實建築照片整理中</span>
                  {m.wikipedia && (
                    <a href={`https://zh.wikipedia.org/wiki/${encodeURIComponent(m.wikipedia)}`}>
                      在維基百科查看 ↗
                    </a>
                  )}
                </div>
                <figcaption>
                  現實建築　{[m.prototype, location].filter(Boolean).join("，")}
                </figcaption>
              </figure>
            </div>
          }
          sections={m.sections}
          sources={m.sources}
        >
          {!hasArticle && <ArticlePlaceholder>設計考據整理中</ArticlePlaceholder>}
          {m.wikipedia && (
            <p className={`mobile-only ${styles.wikipedia}`}>
              <a href={`https://zh.wikipedia.org/wiki/${encodeURIComponent(m.wikipedia)}`}>
                在維基百科查看{m.prototype} ↗
              </a>
            </p>
          )}
          <section id="civilizations" className={styles.users}>
            <SectionHeading label="文明" title="使用此風格的文明" />
            <ul className={styles.civilizations}>
              {m.civilizations.map((c) => (
                <li key={c.slug}>
                  <Link href={`/civilizations/${c.slug}`}>
                    {c.emblem && (
                      <Image src={c.emblem} alt="" width={32} height={32} unoptimized />
                    )}
                    {c.name} <small lang="en">{c.nameEn}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </Article>
      </div>
      <ChapterDock
        sections={[
          ...m.sections.map(({ id, title }) => ({ id, title })),
          { id: "civilizations", title: "使用此風格的文明" },
        ]}
      />
      <PrevNext
        framed
        previous={{
          href: `/monasteries/${previous.slug}`,
          label: "上一款",
          name: previous.name,
          image: previous.image,
        }}
        next={{
          href: `/monasteries/${next.slug}`,
          label: "下一款",
          name: next.name,
          image: next.image,
        }}
      />
    </>
  );
}
