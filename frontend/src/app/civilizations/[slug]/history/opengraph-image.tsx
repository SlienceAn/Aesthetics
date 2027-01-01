import { notFound } from "next/navigation";
import { getCivilization, getCivilizations, getWonderArticle } from "@/lib/data";
import { Brand, COLORS, GameImage, Line, PhotoImage, SHARE_IMAGE, shareImage } from "@/lib/share-image";

export const { size, contentType } = SHARE_IMAGE;
export const alt = "遊戲中的奇觀與現實建築";
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getCivilizations()).map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await getCivilization(slug);
  if (!c) notFound();
  const article = await getWonderArticle(slug);
  const photo = article?.photo;
  const title = article?.name ?? c.wonder ?? `${c.name}的奇觀`;
  const subtitle = [`${c.name}的奇觀`, article?.location].filter(Boolean).join(" · ");
  const credit = photo ? `照片：${photo.author}／${photo.license}` : "";

  return shareImage(
    `${title}${subtitle}${credit}遊戲現實`,
    <>
      {c.wonderImage && (
        <GameImage src={c.wonderImage} left={photo ? 40 : 340} top={25} width={520} height={420} />
      )}
      {photo && (
        <>
          <PhotoImage src={photo.image} left={600} top={0} width={600} height={470} />
          <Tag left={28} color={COLORS.heading} background={COLORS.surface}>
            遊戲
          </Tag>
          <Tag left={628} color="#fff" background={COLORS.accent}>
            現實
          </Tag>
        </>
      )}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 470,
          width: 1200,
          height: 160,
          background: COLORS.surface,
          borderTop: `3px solid ${COLORS.accent}`,
        }}
      />
      <Line left={48} top={486} size={62} maxWidth={720}>
        {title}
      </Line>
      <Line left={50} top={572} size={27} maxWidth={720} color={COLORS.text}>
        {subtitle}
      </Line>
      <Brand left={816} top={490} />
      {photo && (
        <span
          style={{
            position: "absolute",
            left: 818,
            top: 558,
            width: 350,
            color: COLORS.text,
            fontSize: 19,
            fontWeight: 500,
            lineHeight: 1.3,
          }}
        >
          {credit}
        </span>
      )}
    </>,
  );
}

function Tag({
  children,
  ...style
}: { children: string; left: number; color: string; background: string }) {
  return (
    <span
      style={{ position: "absolute", top: 28, padding: "6px 22px", borderRadius: 99, fontSize: 26, ...style }}
    >
      {children}
    </span>
  );
}
