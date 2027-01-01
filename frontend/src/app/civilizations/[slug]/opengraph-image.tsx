import { notFound } from "next/navigation";
import { getCivilization, getCivilizations } from "@/lib/data";
import { Brand, COLORS, GameImage, Line, SHARE_IMAGE, shareImage } from "@/lib/share-image";

export const { size, contentType } = SHARE_IMAGE;
export const alt = "文明圖示、名稱與城堡";
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getCivilizations()).map(({ slug }) => ({ slug }));
}

const CONTENTS = "加成・獨有單位・奇觀歷史";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const c = await getCivilization((await params).slug);
  if (!c) notFound();
  return shareImage(
    c.name + CONTENTS,
    <>
      {c.castleImage && (
        <GameImage src={c.castleImage} left={600} top={60} width={560} height={520} />
      )}
      <Brand left={64} top={52} />
      {c.emblem && (
        <GameImage src={c.emblem} shadow={false} left={64} top={184} width={120} height={120} />
      )}
      <Line left={64} top={314} size={92} maxWidth={530}>
        {c.name}
      </Line>
      <Line left={68} top={434} size={34} maxWidth={500} fontWeight={500} color={COLORS.accent}>
        {c.nameEn}
      </Line>
      <Line left={68} top={506} size={30} maxWidth={500} color={COLORS.text}>
        {CONTENTS}
      </Line>
    </>,
  );
}
