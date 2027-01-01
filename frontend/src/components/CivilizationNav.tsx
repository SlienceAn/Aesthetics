"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { regionLabel } from "@/lib/regions";
import { Breadcrumb } from "./Breadcrumb";
import styles from "./CivilizationNav.module.css";

const TABS = [
  { segment: null, path: "", label: "遊戲資訊" },
  { segment: "history", path: "/history", label: "奇觀歷史" },
  { segment: "castle", path: "/castle", label: "城堡考究" },
];

export function CivilizationBreadcrumb(props: { slug: string; name: string; region?: string }) {
  const segment = useSelectedLayoutSegment();
  const tab = TABS.find((t) => t.segment === segment);
  const region = regionLabel(props.region);
  return (
    <Breadcrumb
      items={[
        { label: "首頁", href: "/" },
        ...(region ? [{ label: region, href: `/?region=${props.region}` }] : []),
        ...(tab?.segment
          ? [{ label: props.name, href: `/civilizations/${props.slug}` }, { label: tab.label }]
          : [{ label: props.name }]),
      ]}
    />
  );
}

export function CivilizationTabs({ slug }: { slug: string }) {
  const active = useSelectedLayoutSegment();
  return (
    <nav className={styles.tabs} aria-label="文明內容">
      {TABS.map(({ segment, path, label }) => (
        <Link
          key={label}
          href={`/civilizations/${slug}${path}`}
          scroll={false}
          onClick={() => {
            // 手機版分頁固定在頂端，從文章中段切換時回到新分頁的開頭
            if (window.matchMedia("(max-width: 47.99rem)").matches) window.scrollTo(0, 0);
          }}
          aria-current={segment === active ? "page" : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
