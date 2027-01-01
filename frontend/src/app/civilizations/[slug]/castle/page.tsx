import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Article, ArticlePlaceholder } from "@/components/Article";
import layout from "@/components/ArticleLayout.module.css";
import { BuildingChips, BuildingList, BuildingSections } from "@/components/CastleBuildings";
import { ChapterDock } from "@/components/ChapterDock";
import { getCastleArticle, getCivilization } from "@/lib/data";
import styles from "./page.module.css";

type Props = PageProps<"/civilizations/[slug]/castle">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCivilization(slug);
  if (!c) notFound();
  const article = await getCastleArticle(slug);
  return { title: `${c.name}：城堡考究`, description: article?.intro };
}

export default async function CastlePage({ params }: Props) {
  const { slug } = await params;
  const c = await getCivilization(slug);
  if (!c) notFound();
  const article = await getCastleArticle(slug);
  const buildings = article?.buildings;
  const sections = article?.sections ?? [];
  const chapters = [
    ...(buildings ?? []).map(({ slug: id, name }) => ({ id, title: name })),
    ...sections.map(({ id, title }) => ({ id, title })),
  ];

  return (
    <div className={`${layout.layout} ${layout.asideLeft}`}>
      <aside className={`${styles.card} ${buildings ? layout.sticky : ""}`}>
        <div className={styles.image}>
          {c.castleImage ? (
            <Image
              src={c.castleImage}
              alt={`${c.name}的城堡`}
              width={199}
              height={178}
              unoptimized
            />
          ) : (
            "城堡圖片整理中"
          )}
        </div>
        {buildings ? (
          <BuildingList buildings={buildings} sections={chapters} />
        ) : (
          <>
            <h2>原型建築</h2>
            {article ? (
              <>
                <p className={styles.prototype}>
                  <strong>{article.name}</strong>
                  {[article.nameEn, article.location].filter(Boolean).join(" · ")}
                </p>
                {article.intro && <p className={styles.intro}>{article.intro}</p>}
              </>
            ) : (
              <p className={styles.intro}>整理中</p>
            )}
          </>
        )}
      </aside>
      {article ? (
        <Article
          title={article.name}
          subtitle={[article.nameEn, article.subtitle].filter(Boolean).join(" · ")}
          facts={[
            // 有列出建築時，地點寫在各座的介紹裡
            { label: "地點", value: buildings ? undefined : article.location },
            { label: "始建", value: article.built },
            { label: "建造者", value: article.builder },
          ].flatMap(({ label, value }) => (value ? [{ label, value }] : []))}
          lead={
            <>
              {article.intro && (
                <p className={buildings ? styles.lead : `mobile-only ${styles.intro}`}>
                  {article.intro}
                </p>
              )}
              {article.note && <p className={styles.note}>{article.note}</p>}
              {buildings && (
                <>
                  {buildings.length > 1 && <BuildingChips buildings={buildings} />}
                  <BuildingSections buildings={buildings} />
                </>
              )}
            </>
          }
          sections={buildings ? sections.map((s) => ({ ...s, label: undefined })) : sections}
          sources={article.sources}
        />
      ) : (
        <Article title={`${c.name}的城堡`} sections={[]}>
          <ArticlePlaceholder>城堡考究整理中</ArticlePlaceholder>
        </Article>
      )}
      {chapters.length > 1 && buildings && <ChapterDock sections={chapters} />}
    </div>
  );
}
