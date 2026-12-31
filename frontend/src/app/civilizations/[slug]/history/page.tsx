import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Article, ArticlePlaceholder } from "@/components/Article";
import layout from "@/components/ArticleLayout.module.css";
import { TableOfContents } from "@/components/TableOfContents";
import { WonderMap } from "@/components/WonderMap";
import { getCivilization, getOtherWonderPlaces, getWonderArticle } from "@/lib/data";
import styles from "./page.module.css";

type Props = PageProps<"/civilizations/[slug]/history">;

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
  const article = await getWonderArticle(slug);
  const figure = c.wonderImage && (
    <figure className={styles.figure}>
      <Image src={c.wonderImage} alt="遊戲中的奇觀" width={346} height={318} unoptimized />
      <figcaption>{article?.caption ?? "遊戲中的奇觀渲染圖"}</figcaption>
    </figure>
  );

  if (!article) {
    return (
      <div className={layout.layout}>
        <Article title={c.wonder ?? "奇觀歷史"} sections={[]} lead={figure}>
          <ArticlePlaceholder>奇觀歷史整理中</ArticlePlaceholder>
        </Article>
      </div>
    );
  }

  const { map } = article;
  return (
    <div className={`${layout.layout} ${layout.asideRight}`}>
      <Article
        title={article.name}
        subtitle={`${article.nameEn} · ${article.subtitle}`}
        facts={[
          ...(article.status ? [{ value: `● ${article.status}`, success: true }] : []),
          { label: "地點", value: article.location },
          { label: "建造", value: article.built },
          { value: `閱讀約 ${article.minutes} 分鐘` },
        ]}
        lead={figure}
        sections={article.sections}
        sources={article.sources}
        sourcesLabel="參考資料"
      />
      <aside className={`${layout.aside} ${layout.sticky}`}>
        <TableOfContents
          sections={article.sections.map(({ id, label, title }) => ({ id, label, title }))}
        />
        {map && (
          <WonderMap
            title={article.name}
            location={article.location}
            wonder={{ name: map.label, lat: map.lat, lon: map.lon }}
            note={map.note}
            places={[...(await getOtherWonderPlaces(slug)), ...(map.places ?? [])]}
          />
        )}
      </aside>
    </div>
  );
}
