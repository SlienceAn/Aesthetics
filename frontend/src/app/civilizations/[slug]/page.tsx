import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CivilizationHero } from "@/components/CivilizationHero";
import { getCastleArticle, getCivilization, getWonderArticle } from "@/lib/data";
import styles from "./page.module.css";

type Props = PageProps<"/civilizations/[slug]">;

const AGES = { castle: "城堡時代", imperial: "帝王時代" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCivilization((await params).slug);
  if (!c) notFound();
  return { title: c.name, description: c.summary ?? c.focus };
}

export default async function CivilizationPage({ params }: Props) {
  const c = await getCivilization((await params).slug);
  if (!c) notFound();
  const [wonder, castle] = await Promise.all([getWonderArticle(c.slug), getCastleArticle(c.slug)]);
  const overview = [
    { term: "文明原型", detail: c.origin },
    { term: "團隊加成", detail: c.teamBonus },
    {
      term: "奇觀",
      detail: wonder ? (
        <Link href={`/civilizations/${c.slug}/history`}>
          {wonder.name}　{wonder.location} · {wonder.built}
        </Link>
      ) : (
        (c.wonder ?? "整理中")
      ),
    },
    {
      term: "城堡原型",
      detail: castle ? (
        <Link href={`/civilizations/${c.slug}/castle`}>
          {castle.name}　{castle.overview ?? castle.location}
        </Link>
      ) : (
        "整理中"
      ),
    },
    { term: "一句話", detail: c.summary },
  ].filter(({ detail }) => detail);

  return (
    <>
      <div className={styles.top}>
        <CivilizationHero
          name={c.name}
          castleImage={c.castleImage}
          wonderImage={c.wonderImage}
          wonder={c.wonder}
        />
        <section className={`${styles.panel} ${styles.overview}`}>
          <h2>文明速覽</h2>
          <dl>
            {overview.map(({ term, detail }) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section>
        <Heading number="01" title="文明加成" />
        <ul className={styles.bonuses}>
          {c.bonuses.map((bonus) => (
            <li key={bonus}>{highlight(bonus)}</li>
          ))}
        </ul>
      </section>

      <section>
        <Heading number="02" title="獨特單位與科技" />
        <div className={styles.columns}>
          <div className={styles.units}>
            {c.uniqueUnits.map((unit) => (
              <article key={unit.nameEn} className={`${styles.panel} ${styles.unit}`}>
                <span className={styles.icon}>
                  <Image src={unit.icon} alt="" width={82} height={82} unoptimized />
                </span>
                <div>
                  <span className={styles.tag}>獨特單位</span>
                  <h3>
                    {unit.name} <small lang="en">{unit.nameEn}</small>
                  </h3>
                  <p>{unit.description}</p>
                  {c.notes?.[unit.nameEn] && <p>{c.notes[unit.nameEn]}</p>}
                </div>
              </article>
            ))}
          </div>
          <div className={`${styles.panel} ${styles.techs}`}>
            {c.uniqueTechs.map((tech) => (
              <article key={tech.nameEn}>
                <div className={styles.techHead}>
                  <h3>
                    {tech.name} <small lang="en">{tech.nameEn}</small>
                  </h3>
                  <span className={styles.age}>{AGES[tech.age]}</span>
                </div>
                <p className={styles.effect}>{tech.description}</p>
                {c.notes?.[tech.nameEn] && <p>{c.notes[tech.nameEn]}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section>
        <Heading number="03" title="圖徽與紋章考據" />
        <div className={styles.columns}>
          {[
            { title: "文明圖徽", image: c.emblem, note: c.emblemNote },
            { title: "文明紋章", image: c.crest, note: c.crestNote },
          ].map(({ title, image, note }) => (
            <article key={title} className={`${styles.panel} ${styles.symbol}`}>
              {image && <Image src={image} alt="" width={96} height={96} unoptimized />}
              <div>
                <h3>{title}</h3>
                <p>{note ?? "考據整理中"}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function Heading({ number, title }: { number: string; title: string }) {
  return (
    <h2 className={styles.heading}>
      <span>{number}</span> {title}
    </h2>
  );
}

/** 放大加成裡的數值，例如 +18%、-25%、免費。 */
function highlight(text: string) {
  return text
    .split(/([+\-−]\d+(?:\.\d+)?%?|\d+(?:\.\d+)?%|免費)/)
    .map((part, index) => (index % 2 === 1 ? <strong key={index}>{part}</strong> : part));
}
