/**
 * Decorative banner for a vidhi / section: toran of mango leaves and marigolds, an alpana mandala,
 * a glowing main motif and two side motifs. Pure SVG, scales to any width, ~3 KB per banner.
 */
import HinduIcon, { type IconName } from "./HinduIcon";

export type Tone = "saffron" | "vermilion" | "gold" | "leaf" | "krishna" | "night" | "lotus";
const TONES: Record<Tone, [string, string, string]> = {
  // [background top, background bottom, mandala colour]
  saffron: ["#FFF4DE", "#FFE0B0", "#E8900C"],
  vermilion: ["#FFEDE8", "#FFCFC4", "#C4211A"],
  gold: ["#FFF8DC", "#F7E3A1", "#B8860B"],
  leaf: ["#F0F7E8", "#D7EBC4", "#3F7D3A"],
  krishna: ["#E9F1FB", "#C9DCF3", "#1F4E8C"],
  night: ["#2A2340", "#15111F", "#E8900C"],
  lotus: ["#FFF0F5", "#FFD3E2", "#C2185B"],
};

export default function VidhiArt({ main, left, right, tone = "saffron", height = 200, label }: {
  main: IconName | string; left?: IconName | string; right?: IconName | string; tone?: Tone; height?: number; label?: string;
}) {
  const [a, b, m] = TONES[tone];
  const id = `g-${tone}-${main}`;
  const dark = tone === "night";
  return (
    <div className="vidhi-art" style={{ height }} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <svg viewBox="0 0 600 220" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
        <defs>
          <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
          <radialGradient id={`${id}-glow`}><stop offset="0" stopColor={dark ? "#FFD27A" : "#FFFFFF"} stopOpacity=".95" /><stop offset="1" stopColor={dark ? "#FFD27A" : "#FFFFFF"} stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="600" height="220" fill={`url(#${id}-bg)`} />
        {/* alpana mandala */}
        <g transform="translate(300 128)" opacity={dark ? 0.55 : 0.35}>
          {[96, 78, 60].map((r, i) => <circle key={r} r={r} fill="none" stroke={m} strokeWidth={i === 1 ? 1.2 : 2} strokeDasharray={i === 0 ? "3 6" : undefined} />)}
          {Array.from({ length: 16 }, (_, i) => (
            <path key={i} d="M0 -96c10 10 10 22 0 32-10-10-10-22 0-32z" fill={m} opacity=".55" transform={`rotate(${i * 22.5})`} />
          ))}
          {Array.from({ length: 24 }, (_, i) => <circle key={i} cx="0" cy="-108" r="2.2" fill={m} transform={`rotate(${i * 15})`} />)}
        </g>
        {/* corner paisleys */}
        {[[0, 220, 1], [600, 220, -1]].map(([x, y, f], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${f} 1)`} opacity={dark ? 0.6 : 0.4}>
            <path d="M0 0c40-10 70-40 60-80-8-26-40-20-38 4 2 18 26 18 26 2" fill="none" stroke={m} strokeWidth="2.4" />
            <circle cx="40" cy="-60" r="3" fill={m} />
          </g>
        ))}
        {/* toran: string, mango leaves, marigolds */}
        <path d="M0 10 Q300 42 600 10" fill="none" stroke="#8A5A2B" strokeWidth="2" />
        {Array.from({ length: 19 }, (_, i) => {
          const x = 15 + i * 31.7;
          const y = 10 + 32 * (1 - Math.pow((x - 300) / 300, 2)) * 0.98;
          return i % 2 ? (
            <path key={i} d={`M${x} ${y}c-7 10-7 22 0 34 7-12 7-24 0-34z`} fill={i % 4 === 1 ? "#3F7D3A" : "#5FA052"} />
          ) : (
            <g key={i}>
              <circle cx={x} cy={y + 8} r="9" fill={i % 4 ? "#F4A300" : "#E86A0C"} />
              <circle cx={x} cy={y + 8} r="4" fill="#C4211A" opacity=".6" />
            </g>
          );
        })}
        {/* glow + motifs */}
        <circle cx="300" cy="128" r="70" fill={`url(#${id}-glow)`} />
      </svg>
      <div className="vidhi-art-icons">
        {left && <HinduIcon name={left} size={Math.round(height * 0.3)} className="side" style={dark ? { color: "#F2E6CF" } : undefined} />}
        <HinduIcon name={main} size={Math.round(height * 0.48)} className="main" style={dark ? { color: "#F2E6CF" } : undefined} />
        {right && <HinduIcon name={right} size={Math.round(height * 0.3)} className="side" style={dark ? { color: "#F2E6CF" } : undefined} />}
      </div>
    </div>
  );
}
