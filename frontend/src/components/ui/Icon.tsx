import type { CSSProperties, ReactNode } from "react";

/*
 * AgroMarket icon set — ported from AgroMarketDesign.html. A single stroke
 * style keeps the whole UI visually consistent. `size` accepts a number (px)
 * or a CSS length string (e.g. "44%").
 */

export type IconName =
  | "search"
  | "cart"
  | "pin"
  | "star"
  | "chevR"
  | "chevL"
  | "chevD"
  | "plus"
  | "minus"
  | "filter"
  | "user"
  | "heart"
  | "leaf"
  | "truck"
  | "check"
  | "x"
  | "sliders"
  | "grid"
  | "store"
  | "box"
  | "clipboard"
  | "chart"
  | "menu"
  | "sun"
  | "sprout"
  | "clock"
  | "tag"
  | "award"
  | "apple"
  | "carrot"
  | "egg"
  | "meat"
  | "bread"
  | "jar"
  | "cup"
  | "arrowR"
  | "arrowL"
  | "layers"
  | "eye"
  | "logout"
  | "trash";

const PATHS: Record<IconName, ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </>
  ),
  cart: (
    <>
      <path d="M2.5 3h2l2 13h11l2-8H6.2" />
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="17" cy="20" r="1.4" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  star: (
    <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17l-5.2 2.6 1-5.8L3.5 9.7l5.9-.9L12 3.5Z" />
  ),
  chevR: <path d="m9 5 7 7-7 7" />,
  chevL: <path d="m15 5-7 7 7 7" />,
  chevD: <path d="m5 9 7 7 7-7" />,
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  minus: <path d="M5 12h14" />,
  filter: (
    <>
      <path d="M4 5h16" />
      <path d="M7 12h10" />
      <path d="M10 19h4" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.4" />
      <path d="M5 20c1-3.6 4-5 7-5s6 1.4 7 5" />
    </>
  ),
  heart: (
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
  ),
  leaf: (
    <>
      <path d="M5 19c0-8 5-13 14-13 0 9-5 14-13 14" />
      <path d="M5 19c2-4 5-7 9-9" />
    </>
  ),
  truck: (
    <>
      <path d="M2 6h11v9H2z" />
      <path d="M13 9h4l3 3v3h-7z" />
      <circle cx="6" cy="18" r="1.6" />
      <circle cx="16" cy="18" r="1.6" />
    </>
  ),
  check: <path d="m4 12 5 5L20 6" />,
  x: (
    <>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 7h10" />
      <path d="M18 7h2" />
      <circle cx="16" cy="7" r="2" />
      <path d="M4 17h2" />
      <path d="M10 17h10" />
      <circle cx="8" cy="17" r="2" />
    </>
  ),
  grid: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.2" />
      <rect x="13" y="4" width="7" height="7" rx="1.2" />
      <rect x="4" y="13" width="7" height="7" rx="1.2" />
      <rect x="13" y="13" width="7" height="7" rx="1.2" />
    </>
  ),
  store: (
    <>
      <path d="M4 9h16v10H4z" />
      <path d="M3 9l1.5-4.5h15L21 9" />
      <path d="M9 19v-5h6v5" />
    </>
  ),
  box: (
    <>
      <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" />
      <path d="M3 7.5 12 12l9-4.5M12 12v9" />
    </>
  ),
  clipboard: (
    <>
      <rect x="6" y="4" width="12" height="17" rx="2" />
      <path d="M9 4h6v3H9z" />
      <path d="M9 12h6M9 16h4" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V4" />
      <path d="M4 20h16" />
      <path d="M8 16v-4" />
      <path d="M12 16V8" />
      <path d="M16 16v-6" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" />
    </>
  ),
  sprout: (
    <>
      <path d="M12 21v-7" />
      <path d="M12 14c0-3-2-5-6-5 0 3 2 5 6 5Z" />
      <path d="M12 13c0-3 2-5 6-5 0 3-2 5-6 5Z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  tag: (
    <>
      <path d="M3 11.5 11.5 3H20v8.5L11.5 20z" />
      <circle cx="15.5" cy="8.5" r="1.3" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="9" r="5" />
      <path d="M9 13.5 7.5 21l4.5-2.5L16.5 21 15 13.5" />
    </>
  ),
  apple: (
    <>
      <path d="M12 8c-1-2-3-2.5-4.5-1.8C5 7.5 4.5 11 6 15c1 2.5 2.5 4 4 4 .8 0 1.3-.4 2-.4s1.2.4 2 .4c1.5 0 3-1.5 4-4 1.5-4 1-7.5-1.5-8.8C18.5 5.5 16.5 6 15.5 8" />
      <path d="M12 8c0-2 .6-3.4 2-4.3" />
    </>
  ),
  carrot: (
    <>
      <path d="M19 5c-2-.4-3.5.2-4.4 1.1M19 5c.4 2-.2 3.5-1.1 4.4M19 5l-3.5 3.5" />
      <path d="M14.5 8.5 6 17c-1.2 1.2-3 1.2-3 1.2s0-1.8 1.2-3l8.3-8.3z" />
    </>
  ),
  egg: <path d="M12 3c3.5 0 6 5 6 9a6 6 0 0 1-12 0c0-4 2.5-9 6-9Z" />,
  meat: (
    <>
      <path d="M7 17c-3-3-3-8 1-10s9-1 10 4-2 8-5 8c-1.5 0-2-1-3.5-1S8.5 18.5 7 17Z" />
      <circle cx="9.5" cy="14.5" r="1.3" />
    </>
  ),
  bread: (
    <>
      <path d="M5 11c0-3 3-5 7-5s7 2 7 5c0 1-1 1.5-2 1.5v5H7v-5c-1 0-2-.5-2-1.5Z" />
      <path d="M10 8.5v2M14 8.5v2" />
    </>
  ),
  jar: (
    <>
      <rect x="7" y="8" width="10" height="12" rx="2" />
      <path d="M8 8V5.5h8V8" />
      <path d="M9 4h6" />
    </>
  ),
  cup: (
    <>
      <path d="M6 8h12l-1.2 11H7.2z" />
      <path d="M18 9h2a2 2 0 0 1 0 4h-2" />
      <path d="M9 4v2M12 3v3M15 4v2" />
    </>
  ),
  arrowR: (
    <>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  arrowL: (
    <>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 13 9 5 9-5" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M10 11v6M14 11v6" />
      <path d="M5 7l1 13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-13" />
      <path d="M9 7V4h6v3" />
    </>
  ),
};

export default function Icon({
  name,
  size = 20,
  stroke = 1.7,
  style,
  className,
}: {
  name: IconName;
  size?: number | string;
  stroke?: number;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
      className={className}
      aria-hidden="true"
    >
      {PATHS[name] ?? null}
    </svg>
  );
}
