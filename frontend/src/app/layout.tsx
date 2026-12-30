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
        <main>
          {children}
          <footer className="footer muted">
            Age of Empires II © Microsoft Corporation. Aesthetics was created under Microsoft&apos;s{" "}
            <a href="https://www.xbox.com/en-us/developers/rules">Game Content Usage Rules</a> using
            assets from Age of Empires II, and it is not endorsed by or affiliated with Microsoft.
            遊戲資料來源：<a href="https://github.com/SiegeEngineers/aoe2techtree">aoe2techtree</a>
          </footer>
        </main>
        <BottomNav />
      </body>
    </html>
  );
}
