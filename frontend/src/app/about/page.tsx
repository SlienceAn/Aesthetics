import type { Metadata } from "next";
import { Article } from "@/components/Article";
import layout from "@/components/ArticleLayout.module.css";
import { Breadcrumb } from "@/components/Breadcrumb";
import { MobileBar } from "@/components/MobileBar";
import { getAbout } from "@/lib/data";

export const metadata: Metadata = {
  title: "關於本站",
  description: "世界奇觀 Wonders 的版權聲明與資料來源。",
};

export default async function AboutPage() {
  const { title, subtitle, sections } = await getAbout();
  return (
    <>
      <MobileBar title={title} back={{ href: "/", label: "回首頁" }} />
      <Breadcrumb items={[{ label: "首頁", href: "/" }, { label: title }]} />
      <div className={layout.layout}>
        <Article title={title} titleAs="h1" subtitle={subtitle} sections={sections} />
      </div>
    </>
  );
}
