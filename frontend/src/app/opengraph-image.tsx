import { COLORS, GameImage, Line, Logo, SHARE_IMAGE, shareImage } from "@/lib/share-image";

export const { size, contentType } = SHARE_IMAGE;
export const alt = "世界奇觀 Wonders：世紀帝國 II 文明圖鑑";

const INTRO = ["世紀帝國 II 文明圖鑑", "62 個文明，查加成，也讀建築史"];

/** 沒有自己預覽圖的頁面都用這張。 */
export default function Image() {
  return shareImage(
    INTRO.join(""),
    <>
      <div style={{ position: "absolute", left: 72, top: 112, display: "flex" }}>
        <Logo size={92} />
      </div>
      <Line left={72} top={222} size={84} maxWidth={480}>
        世界奇觀
      </Line>
      <Line left={76} top={334} size={34} maxWidth={480} fontWeight={500} letterSpacing="0.2em" color={COLORS.accent}>
        WONDERS
      </Line>
      {INTRO.map((line, index) => (
        <Line key={line} left={76} top={416 + index * 50} size={32} maxWidth={520} color={COLORS.text}>
          {line}
        </Line>
      ))}
      <GameImage src="images/wonders/byzantines.webp" left={790} top={60} width={370} height={290} />
      <GameImage src="images/wonders/japanese.webp" left={560} top={190} width={330} height={280} />
      <GameImage src="images/wonders/franks.webp" left={740} top={255} width={420} height={345} />
    </>,
  );
}
