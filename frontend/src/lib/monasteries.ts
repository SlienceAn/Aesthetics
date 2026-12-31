import type { MonasteryCategory } from "@/types";

export const MONASTERY_CATEGORIES: { value: MonasteryCategory; label: string }[] = [
  { value: "unique", label: "文明專屬" },
  { value: "asia", label: "亞洲" },
  { value: "europe", label: "歐洲" },
  { value: "americas", label: "美洲" },
];

export const monasteryCategoryLabel = (value: MonasteryCategory) =>
  MONASTERY_CATEGORIES.find((c) => c.value === value)!.label;
