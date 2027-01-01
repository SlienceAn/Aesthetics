import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CivilizationHero } from "@/components/CivilizationHero";
import { LadderStrip, LadderSummary } from "@/components/LadderSummary";
import { LineIcon } from "@/components/LineIcon";
import { getCivilization, getWonderArticle } from "@/lib/data";
import { regionLabel } from "@/lib/regions";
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
  const wonder = await getWonderArticle(c.slug);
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
    { term: "一句話", detail: c.summary },
  ].filter(({ detail }) => detail);
  const symbols = [
    { title: "文明圖徽", image: c.emblem, note: c.emblemNote },
    { title: "文明紋章", image: c.crest, note: c.crestNote },
  ];

  return (
    <>
      <div className={styles.top}>
        <CivilizationHero
          name={c.name}
          castleImage={c.castleImage}
          wonderImage={c.wonderImage}
          wonder={c.wonder}
        />
        <section className={`desktop-only ${styles.panel} ${styles.overview}`}>
          <h2>文明速覽</h2>
          <dl>
            {overview.map(({ term, detail }) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
          <LadderSummary slug={c.slug} />
        </section>
      </div>

      {/* 手機版的文明速覽；團隊加成併入下面的加成清單 */}
      <section className={`mobile-only ${styles.quick}`} aria-label="文明速覽">
        <p className={styles.quickTags}>
          {[regionLabel(c.region), c.focus].filter(Boolean).map((text) => (
            <span key={text}>{text}</span>
          ))}
        </p>
        {[c.origin, c.summary].filter(Boolean).map((text) => (
          <p key={text}>{text}</p>
        ))}
        <LadderStrip slug={c.slug} />
        <Link href={`/civilizations/${c.slug}/history`} className={styles.quickWonder}>
          {c.wonderImage && <Image src={c.wonderImage} alt="" width={64} height={64} unoptimized />}
          <span>
            奇觀
            <strong>{wonder?.name ?? c.wonder ?? "整理中"}</strong>
            {wonder?.location}
          </span>
          <LineIcon name="next" size={20} />
        </Link>
      </section>

      <section>
        <Heading number="01" title="文明加成" />
        <ul className={styles.bonuses}>
          {c.bonuses.map((bonus) => (
            <li key={bonus}>{bonus}</li>
          ))}
          <li className={`mobile-only ${styles.teamBonus}`}>
            {c.teamBonus}
            <span>團隊加成</span>
          </li>
        </ul>
      </section>

      <section>
        <Heading number="02" title="獨特單位與科技" />
        <div className={styles.columns}>
          <div className={styles.units}>
            {c.uniqueUnits.map((unit) => (
              <article key={unit.nameEn} className={`${styles.panel} ${styles.unit}`}>
                <Image
                  src={unit.icon}
                  alt=""
                  width={56}
                  height={56}
                  unoptimized
                  className={styles.icon}
                />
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
          {symbols.map(({ title, image, note }) => (
            <article key={title} className={`desktop-only ${styles.panel} ${styles.symbol}`}>
              {image && <Image src={image} alt="" width={96} height={96} unoptimized />}
              <div>
                <h3>{title}</h3>
                <p>{note ?? "考據整理中"}</p>
              </div>
            </article>
          ))}
          {symbols.map(({ title, image, note }) => (
            <details key={title} className={`mobile-only ${styles.fold}`}>
              <summary>
                <span>
                  <strong>{title}</strong>
                  <span>{note ?? "考據整理中"}</span>
                </span>
                <LineIcon name="down" size={20} />
              </summary>
              <div>
                {image && <Image src={image} alt="" width={72} height={72} unoptimized />}
                <p>{note ?? "考據整理中"}</p>
              </div>
            </details>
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
