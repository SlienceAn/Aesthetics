export const REGIONS = [
  { value: "europe", label: "歐洲" },
  { value: "asia", label: "亞洲" },
  { value: "africa", label: "非洲" },
  { value: "americas", label: "美洲" },
  { value: "middle-east", label: "中東" },
];

export const regionLabel = (value: string | undefined) =>
  REGIONS.find((r) => r.value === value)?.label;
