import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-tc";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BottomNav } from "@/components/BottomNav";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: { default: "世界奇觀 Wonders", template: "%s｜世界奇觀 Wonders" },
  description: "世紀帝國 II 文明圖鑑：查加成，也讀建築史。",
  openGraph: { siteName: "世界奇觀 Wonders", locale: "zh_TW", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant-TW">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <Suspense>
          <BottomNav />
        </Suspense>
      </body>
    </html>
  );
}
