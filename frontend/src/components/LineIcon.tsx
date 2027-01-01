const PATHS = {
  back: <path d="M15 5l-7 7 7 7" />,
  next: <path d="M9 5l7 7-7 7" />,
  up: <path d="M6 15l6-6 6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  expand: <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  list: <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
  filter: (
    <>
      <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="8" cy="17" r="2" />
    </>
  ),
  dice: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01" strokeWidth="2.6" />
    </>
  ),
  castle: (
    <>
      <path d="M4 21V7h3v2h3V7h4v2h3V7h3v14z" />
      <path d="M10 21v-4a2 2 0 014 0v4" />
    </>
  ),
  church: (
    <>
      <path d="M12 3v6M10 5h4M5 21v-8l7-5 7 5v8z" />
      <path d="M10 21v-4h4v4" />
    </>
  ),
  bars: <path d="M5 20v-8M12 20V5M19 20v-11" strokeWidth="3" />,
  pin: (
    <>
      <path d="M12 21c5-6 7-8.5 7-11.5a7 7 0 10-14 0C5 12.5 7 15 12 21z" />
      <circle cx="12" cy="9.5" r="2.2" />
    </>
  ),
};

export type LineIconName = keyof typeof PATHS;

/** 手機版介面用的線條圖示，顏色跟著文字。 */
export function LineIcon({ name, size = 22 }: { name: LineIconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flex: "none" }}
    >
      {PATHS[name]}
    </svg>
  );
}
