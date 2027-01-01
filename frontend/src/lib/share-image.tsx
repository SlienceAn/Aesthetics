import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { CSSProperties, ReactNode } from "react";
import sharp from "sharp";

/** 連結貼到聊天室時顯示的預覽圖，build 時產生。 */
export const SHARE_IMAGE = { size: { width: 1200, height: 630 }, contentType: "image/jpeg" };

export const COLORS = {
  heading: "#4a3520",
  text: "#6b4f30",
  accent: "#8a6433",
  surface: "#fbf7ec",
};

const FONT_DIR = join(process.cwd(), "node_modules/@fontsource");
const INTER = [500, 700] as const;

/** 中文字型分成一百多個小檔，只載入這張圖用到的字。 */
const getChineseFonts = (() => {
  let files: { file: string; ranges: number[][] }[] | undefined;
  return (text: string) => {
    files ??= [
      ...readFileSync(join(FONT_DIR, "noto-sans-tc/700.css"), "utf8").matchAll(
        /url\(\.\/(files\/[^)]+\.woff)\)[^}]*?unicode-range:([^;}]+)/g,
      ),
    ].map(([, file, ranges]) => ({
      file,
      ranges: ranges.split(",").map((range) => {
        const [start, end = start] = range.trim().slice(2).split("-");
        return [parseInt(start, 16), parseInt(end, 16)];
      }),
    }));
    const codes = [...new Set(text)].map((character) => character.codePointAt(0)!);
    return files
      .filter(({ ranges }) =>
        codes.some((code) => ranges.some(([start, end]) => code >= start && code <= end)),
      )
      .map(({ file }) => ({ name: file, data: readFileSync(join(FONT_DIR, "noto-sans-tc", file)) }));
  };
})();

/** @param text 圖上所有的字，用來決定要載入哪些字型 */
export async function shareImage(text: string, children: ReactNode) {
  const chinese = getChineseFonts(`${text}世界奇觀`);
  const fontFamily = ["Inter", "Inter Ext", ...chinese.map(({ name }) => `"${name}"`)].join(", ");
  const png = new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          position: "relative",
          width: "100%",
          height: "100%",
          color: COLORS.heading,
          background: "radial-gradient(circle at 75% 40%, #fdf6e4, #eddcb0)",
          fontFamily,
          fontWeight: 700,
        }}
      >
        {children}
      </div>
    ),
    {
      ...SHARE_IMAGE.size,
      fonts: [
        ...INTER.map((weight) => ({
          name: "Inter",
          weight,
          data: readFileSync(join(FONT_DIR, `inter/files/inter-latin-${weight}-normal.woff`)),
        })),
        ...INTER.map((weight) => ({
          name: "Inter Ext",
          weight,
          data: readFileSync(join(FONT_DIR, `inter/files/inter-latin-ext-${weight}-normal.woff`)),
        })),
        ...chinese.map((font) => ({ ...font, weight: 700 as const })),
      ],
    },
  );
  // 照片存成 PNG 會超過 1 MB，有些聊天軟體不顯示太大的圖
  const jpeg = await sharp(await png.arrayBuffer())
    .jpeg({ quality: 86, chromaSubsampling: "4:4:4" })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": SHARE_IMAGE.contentType } });
}

type Box = { left: number; top: number; width: number; height: number };

const dataUri = (png: Buffer) => `data:image/png;base64,${png.toString("base64")}`;

const readPublic = (path: string) => readFileSync(join(process.cwd(), "public", path));

const place = (box: Box): CSSProperties => ({ position: "absolute", ...box });

/** 去背的遊戲圖，完整顯示並加上陰影。 */
export async function GameImage({ src, shadow = true, ...box }: Box & { src: string; shadow?: boolean }) {
  const { width, height } = box;
  const image = await sharp(readPublic(src))
    .resize(width, height, { fit: "contain", background: "#0000" })
    .png()
    .toBuffer();
  if (!shadow) return <Picture png={image} box={box} />;
  const blurred = await sharp(image)
    .ensureAlpha()
    .linear([0, 0, 0, 0.3], [74, 53, 32, 0])
    .extend({ top: 16, bottom: 44, left: 30, right: 30, background: "#4a352000" })
    .blur(14)
    .png()
    .toBuffer();
  return (
    <>
      <Picture
        png={blurred}
        box={{ left: box.left - 30, top: box.top, width: width + 60, height: height + 60 }}
      />
      <Picture png={image} box={box} />
    </>
  );
}

/** 現實照片填滿整格；直式照片裁切後看不出全貌，改為完整顯示。 */
export async function PhotoImage({ src, ...box }: Box & { src: string }) {
  const photo = sharp(readPublic(src));
  const { width, height } = await photo.metadata();
  const fit = width < height * 1.2 ? "contain" : "cover";
  const png = await photo.resize(box.width, box.height, { fit, background: "#0000" }).png().toBuffer();
  return <Picture png={png} box={box} />;
}

function Picture({ png, box }: { png: Buffer; box: Box }) {
  // next/og 不能用 next/image
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={dataUri(png)} alt="" style={place(box)} />;
}

export function Logo({ size }: { size: number }) {
  const svg = readFileSync(join(process.cwd(), "src/app/icon.svg")).toString("base64");
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`data:image/svg+xml;base64,${svg}`} alt="" width={size} height={size} />;
}

export function Brand({ left, top }: { left: number; top: number }) {
  return (
    <div
      style={{ position: "absolute", left, top, display: "flex", alignItems: "center", fontSize: 30 }}
    >
      <Logo size={52} />
      <span style={{ marginLeft: 14 }}>世界奇觀</span>
      <span style={{ marginLeft: 14, fontSize: 20, fontWeight: 500, letterSpacing: "0.12em" }}>
        WONDERS
      </span>
    </div>
  );
}

/** 單行文字；超過寬度時縮小字級。中文字寬約等於字級，英文約一半。 */
export function Line({
  children,
  size,
  maxWidth,
  ...style
}: { children: string; size: number; maxWidth: number } & CSSProperties) {
  const units = [...children].reduce((sum, c) => sum + (c.charCodeAt(0) > 0x2e7f ? 1 : 0.6), 0);
  return (
    <span
      style={{
        position: "absolute",
        whiteSpace: "nowrap",
        lineHeight: 1.2,
        ...style,
        fontSize: Math.min(size, Math.floor(maxWidth / units)),
      }}
    >
      {children}
    </span>
  );
}
