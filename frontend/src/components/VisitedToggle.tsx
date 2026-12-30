"use client";

import { toggleVisited, useVisited } from "@/lib/visited";

export function VisitedToggle({ slug }: { slug: string }) {
  const visited = useVisited().includes(slug);
  return (
    <button
      type="button"
      className="pill"
      aria-pressed={visited}
      onClick={() => toggleVisited(slug)}
    >
      {visited ? "已到訪" : "標記為已到訪"}
    </button>
  );
}
