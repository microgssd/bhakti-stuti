/**
 * Bhakti-Stuti icon set — drawn for this site. 48×48 grid, two-tone: ink outline (currentColor)
 * with saffron / vermilion fills. Usage: <HinduIcon name="diya" size={32} />
 */
import type { CSSProperties, ReactNode } from "react";

const S = "#E8900C"; // saffron
const V = "#C4211A"; // vermilion
const G = "#3F7D3A"; // leaf green
const Y = "#F4C430"; // turmeric
const st = { stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const ln = { ...st, fill: "none" };

const ICONS: Record<string, ReactNode> = {
  diya: (<>
    <path d="M24 6c4 6 5 9 5 12a5 5 0 0 1-10 0c0-3 1-6 5-12z" fill={S} />
    <path d="M24 12c1.8 3 2.2 4.6 2.2 6a2.2 2.2 0 0 1-4.4 0c0-1.4.4-3 2.2-6z" fill={Y} />
    <path d="M6 28h36c-2 8-9 13-18 13S8 36 6 28z" fill={V} {...st} />
    <path d="M14 28c2 3 6 5 10 5s8-2 10-5" {...ln} />
  </>),
  kalash: (<>
    <path d="M16 8c2 2 5 3 8 3s6-1 8-3" stroke={G} strokeWidth={3} fill="none" strokeLinecap="round" />
    <path d="M18 6l-3-3M24 5V1M30 6l3-3" stroke={G} strokeWidth={2.5} strokeLinecap="round" />
    <circle cx="24" cy="11" r="5" fill={S} {...st} />
    <path d="M17 16h14l-1 3c6 2 9 7 9 12 0 7-7 12-15 12S9 38 9 31c0-5 3-10 9-12z" fill={V} {...st} />
    <path d="M12 29h24" stroke={Y} strokeWidth={3} />
    <path d="M20 33l4-3 4 3-4 3z" fill={Y} />
  </>),
  om: (<>
    <path d="M10 22c0-5 4-8 8-8s7 3 7 7-3 7-7 7c4 0 8 3 8 8s-4 8-9 8-8-3-9-6" {...ln} strokeWidth={3} />
    <path d="M25 21c3-3 6-4 9-4 5 0 8 4 8 9 0 6-4 10-9 10" {...ln} strokeWidth={3} />
    <path d="M30 10c3 3 7 3 10 0" stroke={V} strokeWidth={3} fill="none" strokeLinecap="round" />
    <circle cx="35" cy="5" r="2.5" fill={V} />
  </>),
  lotus: (<>
    <path d="M24 8c5 5 7 10 7 15s-3 10-7 12c-4-2-7-7-7-12s2-10 7-15z" fill={V} {...st} />
    <path d="M17 22c-5-2-10-1-13 2 2 6 9 11 20 11" fill={S} {...st} />
    <path d="M31 22c5-2 10-1 13 2-2 6-9 11-20 11" fill={S} {...st} />
    <path d="M8 40h32" {...ln} />
    <path d="M14 44h20" {...ln} />
  </>),
  shankh: (<>
    <path d="M8 30c0-10 9-20 22-20 6 0 10 3 10 8 0 3-2 5-4 6 3 3 4 7 2 10-3 5-11 6-18 4-6-1-12-3-12-8z" fill="#FFF6E5" {...st} />
    <path d="M30 10c-2 6-1 12 4 16M22 14c-1 6 0 12 5 17M16 20c0 5 2 9 6 13" {...ln} strokeWidth={1.6} />
    <path d="M40 18l5-3" {...ln} />
    <circle cx="36" cy="16" r="1.6" fill={V} />
  </>),
  bell: (<>
    <path d="M24 4v5" {...ln} />
    <circle cx="24" cy="5" r="2" fill={S} />
    <path d="M14 34V22a10 10 0 0 1 20 0v12l4 4H10z" fill={Y} {...st} />
    <path d="M14 26h20" stroke={V} strokeWidth={2} />
    <circle cx="24" cy="42" r="3" fill={V} />
  </>),
  trishul: (<>
    <path d="M24 4v40" {...ln} strokeWidth={2.6} />
    <path d="M24 4l-3 5h6z" fill={V} />
    <path d="M12 8c0 8 4 12 12 12s12-4 12-12" {...ln} strokeWidth={2.6} />
    <path d="M12 8l-2 3M36 8l2 3" {...ln} />
    <path d="M18 24c2 3 10 3 12 0" stroke={V} strokeWidth={2.4} fill="none" strokeLinecap="round" />
    <rect x="20" y="28" width="8" height="5" rx="2" fill={S} {...st} />
  </>),
  damru: (<>
    <path d="M12 8h24L26 24l10 16H12l10-16z" fill={S} {...st} />
    <path d="M12 8h24M12 40h24" stroke={V} strokeWidth={3} strokeLinecap="round" />
    <path d="M22 24c-5 2-10 2-14 0M26 24c5-2 10-2 14 0" {...ln} />
    <circle cx="7" cy="24" r="2" fill={V} /><circle cx="41" cy="24" r="2" fill={V} />
  </>),
  swastik: (<>
    <path d="M24 10v28M10 24h28M24 10h10M24 38H14M10 24v-10M38 24v10" stroke={V} strokeWidth={3.2} fill="none" strokeLinecap="round" />
    <circle cx="17" cy="17" r="2" fill={V} /><circle cx="31" cy="17" r="2" fill={V} />
    <circle cx="17" cy="31" r="2" fill={V} /><circle cx="31" cy="31" r="2" fill={V} />
  </>),
  tulsi: (<>
    <path d="M10 36h28l-3 9H13z" fill={V} {...st} />
    <path d="M8 32h32v4H8z" fill={S} {...st} />
    <path d="M24 32V10" stroke={G} strokeWidth={2.2} />
    {[[24, 10, -1], [24, 16, 1], [24, 22, -1], [24, 27, 1]].map(([x, y, d], i) => (
      <g key={i}>
        <path d={`M${x} ${y}c${-8 * d} -2 ${-10 * d} 2 ${-10 * d} 5 ${4 * d} 1 ${8 * d} -1 ${10 * d} -5z`} fill={G} />
        <path d={`M${x} ${y + 2}c${7 * d} -2 ${9 * d} 2 ${9 * d} 4 ${-4 * d} 1 ${-7 * d} -1 ${-9 * d} -4z`} fill="#5FA052" />
      </g>
    ))}
  </>),
  coconut: (<>
    <ellipse cx="24" cy="30" rx="13" ry="12" fill="#8A5A2B" {...st} />
    <path d="M20 6c-4 5-6 10-5 14M24 5v14M28 6c4 5 6 10 5 14" stroke={G} strokeWidth={2.4} fill="none" strokeLinecap="round" />
    <circle cx="20" cy="27" r="1.8" fill="#3B2410" /><circle cx="28" cy="27" r="1.8" fill="#3B2410" /><circle cx="24" cy="33" r="1.8" fill="#3B2410" />
    <path d="M11 30h26" stroke={V} strokeWidth={2.4} />
  </>),
  flower: (<>
    {Array.from({ length: 8 }, (_, i) => (
      <ellipse key={i} cx="24" cy="12" rx="5" ry="9" fill={i % 2 ? S : Y} stroke="currentColor" strokeWidth={1.4} transform={`rotate(${i * 45} 24 24)`} />
    ))}
    <circle cx="24" cy="24" r="5" fill={V} {...st} />
  </>),
  bel: (<>
    <path d="M24 42V26" stroke={G} strokeWidth={2.4} strokeLinecap="round" />
    <path d="M24 26C18 22 16 14 24 4c8 10 6 18 0 22z" fill={G} {...st} />
    <path d="M23 27C16 29 8 27 4 18c10-3 17 0 19 9z" fill="#5FA052" {...st} />
    <path d="M25 27c7 2 15 0 19-9-10-3-17 0-19 9z" fill="#5FA052" {...st} />
  </>),
  mango: (<>
    <path d="M4 10h40" {...ln} />
    {[8, 16, 24, 32, 40].map((x, i) => (
      <path key={i} d={`M${x} 10c-4 8-3 16 0 26 3-10 4-18 0-26z`} fill={i % 2 ? "#5FA052" : G} stroke="currentColor" strokeWidth={1.2} />
    ))}
  </>),
  agarbatti: (<>
    <path d="M14 44l6-30M24 44V12M34 44l-6-30" {...ln} />
    <circle cx="20" cy="14" r="1.6" fill={V} /><circle cx="24" cy="12" r="1.6" fill={V} /><circle cx="28" cy="14" r="1.6" fill={V} />
    <path d="M20 10c-3-3 3-4 0-7M24 8c-3-3 3-4 0-7M28 10c3-3-3-4 0-7" stroke="#999" strokeWidth={1.4} fill="none" />
    <rect x="12" y="40" width="24" height="5" rx="2" fill={S} {...st} />
  </>),
  thali: (<>
    <ellipse cx="24" cy="32" rx="20" ry="8" fill={Y} {...st} />
    <ellipse cx="24" cy="31" rx="14" ry="5" fill="none" stroke={V} strokeWidth={1.6} />
    <path d="M20 27h8l-1 2h-6z" fill={V} />
    <path d="M24 14c3 4 3 7 3 8a3 3 0 0 1-6 0c0-1 0-4 3-8z" fill={S} />
    <circle cx="15" cy="30" r="2" fill={V} /><circle cx="33" cy="30" r="2" fill={S} />
  </>),
  feet: (<>
    {[[15, 1], [33, -1]].map(([x, f], i) => (
      <g key={i} transform={`translate(${x} 26) scale(${f} 1)`}>
        <path d="M0 -6c5 0 6 6 5 12-1 5-3 8-6 8s-5-3-5-8c0-6 1-12 6-12z" fill={V} />
        {[[-4, -14], [-1, -16], [2, -15], [5, -13], [7, -10]].map(([a, b], j) => <circle key={j} cx={a} cy={b} r={j === 0 ? 2.2 : 1.6} fill={V} />)}
      </g>
    ))}
  </>),
  peacock: (<>
    <path d="M24 46C22 34 22 22 26 10" stroke={G} strokeWidth={2} fill="none" />
    <ellipse cx="27" cy="13" rx="9" ry="11" fill={G} stroke="currentColor" strokeWidth={1.4} />
    <ellipse cx="27" cy="14" rx="5.5" ry="7" fill="#1F6FB2" />
    <ellipse cx="27" cy="15" rx="3" ry="4" fill={Y} />
    <ellipse cx="27" cy="16" rx="1.6" ry="2" fill="#123" />
  </>),
  modak: (<>
    <path d="M24 6c2 4 6 8 10 12 6 6 6 16-2 20-5 2-11 2-16 0-8-4-8-14-2-20 4-4 8-8 10-12z" fill="#FFF1D6" {...st} />
    <path d="M24 6c-2 8-3 20 0 34M24 6c-6 8-9 18-8 32M24 6c6 8 9 18 8 32" {...ln} strokeWidth={1.4} />
    <circle cx="24" cy="6" r="2" fill={S} />
  </>),
  moon: (<>
    <path d="M30 6a18 18 0 1 0 12 30A15 15 0 0 1 30 6z" fill={Y} {...st} />
    <circle cx="10" cy="10" r="1.4" fill={S} /><circle cx="16" cy="4" r="1" fill={S} /><circle cx="6" cy="20" r="1" fill={S} />
  </>),
  sun: (<>
    <circle cx="24" cy="24" r="9" fill={S} {...st} />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d="M24 4l2 7h-4z" fill={i % 2 ? V : Y} transform={`rotate(${i * 30} 24 24)`} />
    ))}
  </>),
  mala: (<>
    {Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2 + Math.PI / 2;
      return <circle key={i} cx={24 + 15 * Math.cos(a)} cy={20 + 15 * Math.sin(a)} r="2.6" fill={i % 2 ? "#8A5A2B" : "#A9733E"} stroke="currentColor" strokeWidth={0.8} />;
    })}
    <circle cx="24" cy="38" r="3.4" fill={V} {...st} />
    <path d="M24 41v5M21 46h6" stroke={V} strokeWidth={2.4} strokeLinecap="round" />
  </>),
  book: (<>
    <path d="M24 12c-5-3-12-4-18-3v29c6-1 13 0 18 3 5-3 12-4 18-3V9c-6-1-13 0-18 3z" fill="#FFF6E5" {...st} />
    <path d="M24 12v29" {...ln} />
    <path d="M10 16h9M10 21h9M10 26h8M29 16h9M29 21h9M29 26h8" stroke={V} strokeWidth={1.4} />
    <path d="M20 4h8l-1 4h-6z" fill={V} />
  </>),
  home: (<>
    <path d="M6 22L24 6l18 16" {...ln} />
    <path d="M10 20v22h28V20" fill="#FFF6E5" {...st} />
    <path d="M20 42V30h8v12" fill={V} {...st} />
    <path d="M14 26h-2M36 26h-2" {...ln} />
    <path d="M18 18c2 2 4 3 6 3s4-1 6-3" stroke={G} strokeWidth={2.4} fill="none" strokeLinecap="round" />
    <circle cx="24" cy="14" r="2" fill={S} />
  </>),
  baby: (<>
    <circle cx="24" cy="15" r="8" fill="#F6D5B0" {...st} />
    <path d="M10 42c0-9 6-15 14-15s14 6 14 15" fill={Y} {...st} />
    <path d="M24 9c-2-3 2-4 2-2" {...ln} />
    <circle cx="24" cy="17" r="1.4" fill={V} />
  </>),
  kusha: (<>
    <path d="M24 44V16M18 44c0-12 1-20 4-30M30 44c0-12-1-20-4-30M12 44c1-10 4-18 8-24M36 44c-1-10-4-18-8-24" stroke={G} strokeWidth={2} fill="none" strokeLinecap="round" />
    <circle cx="16" cy="40" r="1.4" fill="#222" /><circle cx="22" cy="42" r="1.2" fill="#222" /><circle cx="30" cy="41" r="1.4" fill="#222" />
    <path d="M10 44h28" {...ln} />
  </>),
  hands: (<>
    <path d="M22 42V24c0-4-1-8-3-12-1-2-4-1-4 1l1 9-6 8c-2 3-2 6 0 9l3 3" fill="#F6D5B0" {...st} />
    <path d="M26 42V24c0-4 1-8 3-12 1-2 4-1 4 1l-1 9 6 8c2 3 2 6 0 9l-3 3" fill="#F6D5B0" {...st} />
    <path d="M24 4v4M18 6l2 3M30 6l-2 3" stroke={S} strokeWidth={2} strokeLinecap="round" />
  </>),
  flame: (<>
    <path d="M24 4c8 9 12 15 12 22a12 12 0 0 1-24 0c0-5 3-9 6-12 0 4 2 6 4 6 0-6 0-10 2-16z" fill={V} {...st} />
    <path d="M24 22c3 3 5 6 5 9a5 5 0 0 1-10 0c0-3 2-5 5-9z" fill={Y} />
  </>),
  rangoli: (<>
    <circle cx="24" cy="24" r="20" fill="none" stroke={V} strokeWidth={1.6} strokeDasharray="2 3" />
    {Array.from({ length: 8 }, (_, i) => (
      <path key={i} d="M24 6c4 6 4 12 0 16-4-4-4-10 0-16z" fill={i % 2 ? S : V} transform={`rotate(${i * 45} 24 24)`} />
    ))}
    <circle cx="24" cy="24" r="4" fill={Y} {...st} />
  </>),
  gada: (<>
    <path d="M30 18L8 40" {...ln} strokeWidth={3} />
    <circle cx="33" cy="15" r="9" fill={Y} {...st} />
    <path d="M27 9l12 12M27 21l12-12M33 6v18M24 15h18" stroke={V} strokeWidth={1.4} />
    <circle cx="8" cy="40" r="2.6" fill={S} />
  </>),
  vehicle: (<>
    <path d="M6 32l4-10c1-3 3-4 6-4h16c3 0 5 1 6 4l4 10v6H6z" fill="#FFF6E5" {...st} />
    <circle cx="14" cy="38" r="4" fill="#333" /><circle cx="34" cy="38" r="4" fill="#333" />
    <path d="M12 26h24" {...ln} />
    <path d="M18 18c2 2 4 2 6 2s4 0 6-2" stroke={G} strokeWidth={2.2} fill="none" strokeLinecap="round" />
    <path d="M24 30l3 3-3 3-3-3z" fill={V} />
  </>),
  shop: (<>
    <path d="M6 18h36l-3-9H9z" fill={V} {...st} />
    <path d="M8 18v24h32V18" fill="#FFF6E5" {...st} />
    <rect x="14" y="26" width="20" height="16" fill={Y} {...st} />
    <path d="M24 29v10M20 34h8" stroke={V} strokeWidth={2} strokeLinecap="round" />
  </>),
  water: (<>
    <path d="M10 18h28l-3 22c0 3-5 5-11 5s-11-2-11-5z" fill="#B8862E" {...st} />
    <path d="M14 10h20l4 8H10z" fill={Y} {...st} />
    <path d="M24 22c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z" fill="#5BA4D9" />
  </>),
  star: (<>
    <path d="M24 4l5.5 13H43l-11 8.5 4.5 14L24 31l-12.5 8.5 4.5-14L5 17h13.5z" fill={Y} {...st} />
    <circle cx="24" cy="22" r="3" fill={V} />
  </>),
};

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

export default function HinduIcon({ name, size = 32, title, style, className }: { name: IconName | string; size?: number; title?: string; style?: CSSProperties; className?: string }) {
  const body = ICONS[name] ?? ICONS.diya;
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}
      aria-label={title} className={`h-icon ${className ?? ""}`} style={{ color: "var(--icon-ink, #1A1410)", flex: "0 0 auto", ...style }}>
      {body}
    </svg>
  );
}
