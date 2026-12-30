"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function RandomRedirect({ slugs }: { slugs: string[] }) {
  const router = useRouter();
  useEffect(() => {
    const slug = slugs[Math.floor(Math.random() * slugs.length)];
    router.replace(slug ? `/civilizations/${slug}` : "/");
  }, [router, slugs]);
  return <p className="lead">正在挑選文明…</p>;
}
