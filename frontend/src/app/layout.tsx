import type { Metadata } from "next";
import { BottomNav } from "@/components/BottomNav";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: { default: "Aesthetics", template: "%s｜Aesthetics" },
  description: "從建築認識各個文明",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant-TW">
      <body>
        <main>{children}</main>
        <BottomNav />
      </body>
    </html>
  );
}
