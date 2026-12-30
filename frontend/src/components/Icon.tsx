import Image from "next/image";

type Props = { name: string; width: number; height?: number };

/** public/icons/ 裡從 Figma 匯出的裝飾圖示。 */
export function Icon({ name, width, height = width }: Props) {
  return <Image src={`/icons/${name}.svg`} alt="" width={width} height={height} unoptimized />;
}
