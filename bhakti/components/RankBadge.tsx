import { JAPA_MILESTONES, rankOf, type Glyph, type Metal } from "@/lib/quiz-ranks";

/** Metal palettes: [face, rim/dark, inner light, highlight]. */
const M: Record<Metal, [string, string, string, string]> = {
  clay: ["#c98a5a", "#7d4524", "#f3d9c2", "#e2a97d"],
  copper: ["#d9824a", "#8a3f14", "#f8d2b5", "#f1a676"],
  bronze: ["#b8893a", "#6a4a10", "#f0dcae", "#d9b25f"],
  silver: ["#c9ccd1", "#5f646b", "#f4f5f7", "#eef0f3"],
  gold: ["#e3b33d", "#835c06", "#fff1c4", "#f7d77a"],
};
const NAVARATNA = ["#c4211a", "#1f6fbf", "#1f8a4c", "#e8c33a", "#7a2d8f", "#f2f2f2", "#d9824a", "#3a3a3a", "#e9dcc0"];

function Sym({ g, c }: { g: Glyph; c: string }) {
  const s = { stroke: c, strokeWidth: 2.6, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (g) {
    case "diya":
      return <g><path d="M33 54h34c-2 9-9 14-17 14s-15-5-17-14z" fill={c} /><path d="M50 30c6 8 6 14 0 20-6-6-6-12 0-20z" fill="#c4211a" /></g>;
    case "lotus":
      return <path d="M50 33c7 9 7 21 0 31-7-10-7-22 0-31zM50 64c-10-2-17-10-18-20 9 2 15 9 18 20zM50 64c10-2 17-10 18-20-9 2-15 9-18 20z" fill={c} />;
    case "conch":
      return <g><path d="M37 65c-4-15 4-31 19-33 10 4 10 21 0 29-6 4-13 6-19 4z" fill={c} /><path d="M48 40c6 2 8 10 2 16" {...s} stroke="#fff" strokeOpacity=".6" /></g>;
    case "bell":
      return <g><path d="M50 29v5M37 62c2-4 3-10 3-14 0-8 4-13 10-13s10 5 10 13c0 4 1 10 3 14z" fill={c} stroke={c} strokeWidth="1.5" /><circle cx="50" cy="66" r="3.2" fill={c} /></g>;
    case "mala":
      return <g><circle cx="50" cy="47" r="15" stroke={c} strokeWidth="3.4" fill="none" strokeDasharray="0.5 5.2" strokeLinecap="round" /><path d="M50 62l-5 9h10z" fill="#c4211a" /></g>;
    case "book":
      return <g><path d="M30 38c7-3 14-3 20 2 6-5 13-5 20-2v26c-7-3-14-3-20 2-6-5-13-5-20-2z" fill={c} /><path d="M50 40v26" stroke="#fff" strokeOpacity=".7" strokeWidth="1.6" /></g>;
    case "trishul":
      return <path d="M50 71V33M37 37c0 12 6 17 13 17s13-5 13-17M50 28l-3.5 7h7z" {...s} strokeWidth={3} />;
    case "sun":
      return (
        <g>
          <circle cx="50" cy="50" r="9" fill={c} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            return <line key={i} x1={50 + 13 * Math.cos(a)} y1={50 + 13 * Math.sin(a)} x2={50 + 19 * Math.cos(a)} y2={50 + 19 * Math.sin(a)} stroke={c} strokeWidth="2.6" strokeLinecap="round" />;
          })}
        </g>
      );
    default:
      return <text x="50" y="62" textAnchor="middle" fontSize="34" fill={c} fontFamily="'Rozha One', serif">ॐ</text>;
  }
}

/** A Gyan Pariksha rank badge, drawn in SVG (no images to load). Higher ranks get richer metal, petals, gems, rays and a crown. */
export default function RankBadge({ rank, size = 96, locked = false, title }: { rank: number; size?: number; locked?: boolean; title?: string }) {
  const r = rankOf(rank);
  const [f, d, l, h] = M[r.metal];
  const t = r.tier;
  const id = `rb${r.n}`;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={title ?? r.name.en} className={`rank-badge${locked ? " locked" : ""}`}>
      <defs>
        <radialGradient id={`${id}f`} cx="38%" cy="30%" r="75%">
          <stop offset="0" stopColor={h} />
          <stop offset=".55" stopColor={f} />
          <stop offset="1" stopColor={d} />
        </radialGradient>
        <radialGradient id={`${id}l`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor={l} />
        </radialGradient>
      </defs>
      {t >= 4 && Array.from({ length: 24 }, (_, k) => <path key={`r${k}`} d="M50 0l3 10h-6z" fill={d} transform={`rotate(${k * 15} 50 50)`} />)}
      {t >= 2 && Array.from({ length: 16 }, (_, k) => <ellipse key={`p${k}`} cx="50" cy="8.5" rx="5" ry="9" fill={`url(#${id}f)`} stroke={d} strokeWidth="1" transform={`rotate(${k * 22.5} 50 50)`} />)}
      <circle cx="50" cy="50" r="38" fill={`url(#${id}f)`} stroke={d} strokeWidth="3" />
      {t >= 1 && <circle cx="50" cy="50" r="34" fill="none" stroke={d} strokeWidth="2" strokeDasharray="0.1 4" strokeLinecap="round" opacity=".7" />}
      <circle cx="50" cy="50" r="28.5" fill={`url(#${id}l)`} stroke={d} strokeWidth="1.5" />
      {t >= 3 && (t >= 4 ? NAVARATNA : ["#c4211a", "#c4211a", "#c4211a", "#c4211a"]).map((c, k, arr) => {
        const a = (k * 2 * Math.PI) / arr.length - Math.PI / 2;
        return <circle key={`g${k}`} cx={50 + 32 * Math.cos(a)} cy={50 + 32 * Math.sin(a)} r="3.2" fill={c} stroke={d} strokeWidth=".8" />;
      })}
      <Sym g={r.glyph} c={d} />
      {t >= 5 && <path d="M36 15l5 7 9-10 9 10 5-7-2 12H38z" fill={f} stroke={d} strokeWidth="1.2" />}
    </svg>
  );
}

/** A japa milestone medal: a bead ring around a metal disc with Om. */
export function JapaMedal({ k, size = 64, locked = false }: { k: string; size?: number; locked?: boolean }) {
  const m = JAPA_MILESTONES.find((x) => x.key === k) ?? JAPA_MILESTONES[0];
  const [f, d, , h] = M[m.metal];
  const id = `jm${m.key}`;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={m.name.en} className={`rank-badge${locked ? " locked" : ""}`}>
      <defs>
        <radialGradient id={id} cx="38%" cy="30%" r="75%"><stop offset="0" stopColor={h} /><stop offset=".6" stopColor={f} /><stop offset="1" stopColor={d} /></radialGradient>
      </defs>
      <circle cx="50" cy="50" r="42" fill="none" stroke={d} strokeWidth="5.5" strokeDasharray="0.1 9.2" strokeLinecap="round" />
      <circle cx="50" cy="50" r="31" fill={`url(#${id})`} stroke={d} strokeWidth="2.5" />
      <text x="50" y="60" textAnchor="middle" fontSize="26" fill={d} fontFamily="'Rozha One', serif">ॐ</text>
      <path d="M50 92l-5-7h10z" fill="#c4211a" />
    </svg>
  );
}
