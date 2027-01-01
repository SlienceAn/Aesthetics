import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Article } from "@/components/Article";
import layout from "@/components/ArticleLayout.module.css";
import { ChapterDock } from "@/components/ChapterDock";
import { TableOfContents } from "@/components/TableOfContents";
import { WonderMap, WonderMapPlaceholder } from "@/components/WonderMap";
import { getCivilization, getOtherWonderPlaces, getWonderArticle } from "@/lib/data";
import styles from "./page.module.css";

type Props = PageProps<"/civilizations/[slug]/history">;

/** 還沒有文章的文明先列出這三節 */
const PLACEHOLDER_SECTIONS = ["基本資料", "建築歷史", "主要建築特色"].map((title, index) => ({
  id: `section-${index + 1}`,
  label: "一二三"[index],
  title,
}));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCivilization(slug);
  if (!c) notFound();
  const article = await getWonderArticle(slug);
  return { title: `${c.name}：奇觀歷史`, description: article?.subtitle };
}

export default async function HistoryPage({ params }: Props) {
  const { slug } = await params;
  const c = await getCivilization(slug);
  if (!c) notFound();
  const article = (await getWonderArticle(slug)) ?? undefined;
  const map = c.wonderMap;
  const sections = article?.sections ?? PLACEHOLDER_SECTIONS;

  return (
    <div className={`${layout.layout} ${layout.asideRight}`}>
      <Article
        title={article?.name ?? c.wonder ?? "奇觀歷史"}
        subtitle={article && `${article.nameEn} · ${article.subtitle}`}
        facts={
          article && [
            ...(article.status ? [{ mobileLabel: "現況", value: `● ${article.status}`, success: true }] : []),
            { label: "地點", value: article.location },
            { label: "建造", value: article.built },
            { value: `閱讀約 ${article.minutes} 分鐘` },
          ]
        }
        lead={
          <figure className={styles.figure}>
            {c.wonderImage ? (
              <>
                <Image src={c.wonderImage} alt="遊戲中的奇觀" width={346} height={318} unoptimized />
                <figcaption>{article?.caption ?? "遊戲中的奇觀渲染圖"}</figcaption>
              </>
            ) : (
              <p>奇觀圖片整理中</p>
            )}
          </figure>
        }
        sections={sections}
        sources={article?.sources}
        sourcesLabel="參考資料"
      />
      <aside className={`${layout.aside} ${layout.sticky}`}>
        <TableOfContents
          sections={sections.map(({ id, label, title }) => ({ id, label, title }))}
        />
        <div id="wonder-map" className={styles.map}>
          {c.wonder && map ? (
            <WonderMap
              title={c.wonder}
              location={map.location}
              lat={map.lat}
              lon={map.lon}
              note={map.note}
              places={[...(await getOtherWonderPlaces(slug)), ...(map.places ?? [])]}
            />
          ) : (
            <WonderMapPlaceholder />
          )}
        </div>
      </aside>
      <ChapterDock
        sections={[
          ...sections.map(({ id, title }) => ({ id, title })),
          ...(article?.sources.length ? [{ id: "sources", title: "參考資料" }] : []),
          { id: "wonder-map", title: "奇觀位置" },
        ]}
      />
    </div>
  );
}
