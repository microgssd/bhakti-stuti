import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { daysBetween, type Ekadashi, type MoonDay } from "@/lib/panchang";

const T = {
  en: { eka: "Next Ekadashi", pur: "Next Purnima", ama: "Next Amavasya", purT: "Purnima", amaT: "Amavasya", purSub: "Full moon", amaSub: "New moon",
    tithi: "Tithi", parana: "Parana", shukla: "Shukla paksha", krishna: "Krishna paksha", purHint: "Satyanarayan katha, snan and daan", amaHint: "Pitru tarpan and deep daan" },
  hi: { eka: "अगली एकादशी", pur: "अगली पूर्णिमा", ama: "अगली अमावस्या", purT: "पूर्णिमा", amaT: "अमावस्या", purSub: "पूरा चाँद", amaSub: "नया चाँद",
    tithi: "तिथि", parana: "पारण", shukla: "शुक्ल पक्ष", krishna: "कृष्ण पक्ष", purHint: "सत्यनारायण कथा, स्नान और दान", amaHint: "पितृ तर्पण और दीपदान" },
  bn: { eka: "পরের একাদশী", pur: "পরের পূর্ণিমা", ama: "পরের অমাবস্যা", purT: "পূর্ণিমা", amaT: "অমাবস্যা", purSub: "পূর্ণ চাঁদ", amaSub: "নতুন চাঁদ",
    tithi: "তিথি", parana: "পারণ", shukla: "শুক্লপক্ষ", krishna: "কৃষ্ণপক্ষ", purHint: "সত্যনারায়ণ কথা, স্নান ও দান", amaHint: "পিতৃতর্পণ ও দীপদান" },
};
const LOC: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", bn: "bn-IN" };

/** A deterministic star field (same on server and client). */
function Stars({ n, seed, h = 120 }: { n: number; seed: number; h?: number }) {
  let x = seed;
  const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  return (
    <g className="mc-stars">
      {Array.from({ length: n }, (_, i) => {
        const cx = rnd() * 200, cy = rnd() * h, r = rnd() < 0.15 ? 1.3 : 0.6 + rnd() * 0.5;
        return <circle key={i} cx={cx.toFixed(1)} cy={cy.toFixed(1)} r={r.toFixed(2)} style={{ animationDelay: `${(i % 7) * 0.6}s` }} />;
      })}
    </g>
  );
}

function Craters({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const c = [[-0.35, -0.25, 0.16], [0.22, -0.4, 0.1], [0.3, 0.15, 0.2], [-0.15, 0.35, 0.12], [-0.45, 0.2, 0.07], [0.05, -0.05, 0.08], [0.48, -0.1, 0.06]];
  return (
    <g>
      {c.map(([dx, dy, rr], i) => (
        <g key={i}>
          <circle cx={cx + dx * r} cy={cy + dy * r} r={rr * r} fill="#c9b48a" opacity=".35" />
          <circle cx={cx + dx * r + rr * r * 0.18} cy={cy + dy * r + rr * r * 0.18} r={rr * r * 0.78} fill="#f6ead0" opacity=".35" />
        </g>
      ))}
      <path d={`M${cx - r * 0.7} ${cy - r * 0.05} q${r * 0.3} ${-r * 0.25} ${r * 0.6} ${-r * 0.05} t${r * 0.6} ${r * 0.1}`} stroke="#b9a27a" strokeOpacity=".25" strokeWidth={r * 0.12} fill="none" strokeLinecap="round" />
    </g>
  );
}

export function MoonArt({ kind, paksha = "shukla" }: { kind: "ekadashi" | "purnima" | "amavasya"; paksha?: "shukla" | "krishna" }) {
  const id = `mc-${kind}`;
  if (kind === "purnima") {
    return (
      <svg viewBox="0 0 200 150" className="mc-svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <radialGradient id={`${id}-sky`} cx="50%" cy="35%" r="80%"><stop offset="0" stopColor="#3b1f3f" /><stop offset=".6" stopColor="#1d1230" /><stop offset="1" stopColor="#0d0a1c" /></radialGradient>
          <radialGradient id={`${id}-glow`}><stop offset="0" stopColor="#fff3c9" stopOpacity=".55" /><stop offset=".5" stopColor="#f3d27a" stopOpacity=".15" /><stop offset="1" stopColor="#f3d27a" stopOpacity="0" /></radialGradient>
          <radialGradient id={`${id}-moon`} cx="40%" cy="38%" r="65%"><stop offset="0" stopColor="#fffbea" /><stop offset=".7" stopColor="#f6e6b8" /><stop offset="1" stopColor="#dcc48c" /></radialGradient>
          <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1638" /><stop offset="1" stopColor="#0b0a18" /></linearGradient>
        </defs>
        <rect width="200" height="150" fill={`url(#${id}-sky)`} />
        <Stars n={34} seed={11} h={100} />
        <circle className="mc-halo" cx="100" cy="58" r="56" fill={`url(#${id}-glow)`} />
        <circle cx="100" cy="58" r="44" fill="none" stroke="#f3d27a" strokeOpacity=".18" />
        <circle cx="100" cy="58" r="30" fill={`url(#${id}-moon)`} />
        <Craters cx={100} cy={58} r={30} />
        <rect y="108" width="200" height="42" fill={`url(#${id}-sea)`} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} className="mc-shimmer" x={100 - (18 - i * 2.4)} y={112 + i * 6} width={(18 - i * 2.4) * 2} height="1.6" rx=".8" fill="#f6e6b8" opacity={0.75 - i * 0.1} style={{ animationDelay: `${i * 0.3}s` }} />
        ))}
        <path d="M0 108 Q50 104 100 108 T200 108" stroke="#e9c46a" strokeOpacity=".35" fill="none" />
      </svg>
    );
  }
  if (kind === "amavasya") {
    return (
      <svg viewBox="0 0 200 150" className="mc-svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <radialGradient id={`${id}-sky`} cx="50%" cy="40%" r="80%"><stop offset="0" stopColor="#1a1426" /><stop offset="1" stopColor="#07060d" /></radialGradient>
          <radialGradient id={`${id}-disc`} cx="60%" cy="35%" r="70%"><stop offset="0" stopColor="#2a2438" /><stop offset="1" stopColor="#0c0a14" /></radialGradient>
          <radialGradient id={`${id}-flame`} cx="50%" cy="70%" r="60%"><stop offset="0" stopColor="#fff3c4" /><stop offset=".5" stopColor="#f6a623" /><stop offset="1" stopColor="#d8431b" /></radialGradient>
          <radialGradient id={`${id}-lamp`}><stop offset="0" stopColor="#f6a623" stopOpacity=".45" /><stop offset="1" stopColor="#f6a623" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="200" height="150" fill={`url(#${id}-sky)`} />
        <Stars n={70} seed={37} h={150} />
        <path d="M-10 40 Q60 10 120 30 T210 20" stroke="#c9b6ff" strokeOpacity=".08" strokeWidth="22" fill="none" />
        <circle cx="100" cy="58" r="30" fill={`url(#${id}-disc)`} />
        <circle cx="100" cy="58" r="30" fill="none" stroke="#b8a6e8" strokeOpacity=".35" strokeWidth="1.2" />
        <path d="M118 34 A30 30 0 0 1 118 82" stroke="#e9dcff" strokeOpacity=".55" strokeWidth="1.4" fill="none" />
        <circle cx="100" cy="128" r="26" fill={`url(#${id}-lamp)`} className="mc-halo" />
        <path className="mc-flame" d="M100 108c-4 6-6 9-6 13a6 6 0 0 0 12 0c0-4-2-7-6-13z" fill={`url(#${id}-flame)`} />
        <path d="M84 128c2 7 8 11 16 11s14-4 16-11c-5 2-10 3-16 3s-11-1-16-3z" fill="#c07a2a" />
        <path d="M84 128c5 2 10 3 16 3s11-1 16-3" stroke="#f3d27a" strokeOpacity=".6" fill="none" />
      </svg>
    );
  }
  // Ekadashi: the 11th lunar day, a gibbous moon (lit on the right while waxing, on the left while waning) with a tulsi sprig.
  const waxing = paksha === "shukla";
  return (
    <svg viewBox="0 0 200 150" className="mc-svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-sky`} cx="50%" cy="30%" r="85%"><stop offset="0" stopColor="#5a1d16" /><stop offset=".65" stopColor="#2e0f0b" /><stop offset="1" stopColor="#160806" /></radialGradient>
        <radialGradient id={`${id}-moon`} cx={waxing ? "62%" : "38%"} cy="38%" r="70%"><stop offset="0" stopColor="#fffbea" /><stop offset=".75" stopColor="#f3dfa6" /><stop offset="1" stopColor="#d6b977" /></radialGradient>
        <radialGradient id={`${id}-glow`}><stop offset="0" stopColor="#ffe6a6" stopOpacity=".4" /><stop offset="1" stopColor="#ffe6a6" stopOpacity="0" /></radialGradient>
        <clipPath id={`${id}-clip`}><circle cx="100" cy="62" r="32" /></clipPath>
      </defs>
      <rect width="200" height="150" fill={`url(#${id}-sky)`} />
      <Stars n={30} seed={5} h={120} />
      <circle className="mc-halo" cx="100" cy="62" r="54" fill={`url(#${id}-glow)`} />
      <circle cx="100" cy="62" r="32" fill="#2a1410" />
      <g clipPath={`url(#${id}-clip)`}>
        <circle cx="100" cy="62" r="32" fill={`url(#${id}-moon)`} />
        <Craters cx={100} cy={62} r={32} />
        <ellipse cx={waxing ? 82 : 118} cy="62" rx="13" ry="32" fill="#2a1410" opacity=".88" />
        <ellipse cx={waxing ? 76 : 124} cy="62" rx="12" ry="32" fill="#2a1410" />
      </g>
      <circle cx="100" cy="62" r="32" fill="none" stroke="#e9c46a" strokeOpacity=".3" />
      <g transform="translate(140 96) rotate(-18)">
        <path d="M0 40 C2 24 2 10 0 0" stroke="#4f8a3a" strokeWidth="2" fill="none" />
        {[6, 14, 22, 30].map((y, i) => (
          <g key={i}>
            <path d={`M0 ${y} q-12 -4 -14 -12 q10 0 14 12z`} fill="#5c9c43" />
            <path d={`M0 ${y + 3} q12 -4 14 -12 q-10 0 -14 12z`} fill="#4b8a36" />
          </g>
        ))}
        <circle cx="0" cy="-2" r="3" fill="#8b4a8f" />
      </g>
      <path d="M0 138 Q50 128 100 134 T200 130 V150 H0z" fill="#1a0805" />
    </svg>
  );
}

const time = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleString(LOC[lang], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
const dayLabel = (iso: string, lang: Lang) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString(LOC[lang], { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/** Ekadashi, Purnima and Amavasya cards with illustrated night skies and tithi details. */
export default function MoonCards({ lang, today, next, purnima, amavasya }: {
  lang: Lang; today: { y: number; m: number; d: number }; next?: Ekadashi; purnima?: MoonDay; amavasya?: MoonDay;
}) {
  const s = T[lang];
  const d = t(lang);
  const when = (iso: string) => {
    const n = daysBetween(today, iso);
    if (n === 0) return { text: d.moon.today, hot: true };
    if (n === 1) return { text: d.moon.tomorrow, hot: true };
    return { text: lang === "en" ? `in ${n} days` : `${n.toLocaleString(LOC[lang])} ${d.moon.days}`, hot: false };
  };
  const cards = [
    next && {
      key: "ekadashi", art: <MoonArt kind="ekadashi" paksha={next.paksha} />, kicker: s.eka, title: lang === "en" ? next.name.en : next.name[lang],
      sub: next.paksha === "shukla" ? s.shukla : s.krishna, date: next.date,
      rows: [[s.tithi, `${time(next.tithiStart, lang)} – ${time(next.tithiEnd, lang)}`], [s.parana, `${time(next.parana.start, lang)}${next.parana.end ? ` – ${new Date(next.parana.end).toLocaleTimeString(LOC[lang], { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}` : ""}`]],
    },
    purnima && {
      key: "purnima", art: <MoonArt kind="purnima" />, kicker: s.pur, title: s.purT, sub: s.purSub, date: purnima.date,
      rows: [[s.tithi, `${time(purnima.tithiStart, lang)} – ${time(purnima.tithiEnd, lang)}`], ["✦", s.purHint]],
    },
    amavasya && {
      key: "amavasya", art: <MoonArt kind="amavasya" />, kicker: s.ama, title: s.amaT, sub: s.amaSub, date: amavasya.date,
      rows: [[s.tithi, `${time(amavasya.tithiStart, lang)} – ${time(amavasya.tithiEnd, lang)}`], ["✦", s.amaHint]],
    },
  ].filter(Boolean) as { key: string; art: JSX.Element; kicker: string; title: string; sub: string; date: string; rows: string[][] }[];

  return (
    <section className="mc" aria-label={d.moon.upcomingMoon}>
      {cards.map((c) => {
        const w = when(c.date);
        return (
          <Link key={c.key} href={`/${lang}/calendar`} className={`mc-card mc-${c.key}`}>
            <span className="mc-art">{c.art}</span>
            <span className="mc-body">
              <span className="mc-kicker">{c.kicker}</span>
              <span className="mc-title">{c.title}</span>
              <span className="mc-sub">{c.sub}</span>
              <span className="mc-date">
                <b>{dayLabel(c.date, lang)}</b>
                <i className={w.hot ? "hot" : ""}>{w.text}</i>
              </span>
              <span className="mc-rows">
                {c.rows.map(([k, v]) => (
                  <span key={k} className="mc-row"><em>{k}</em><span>{v}</span></span>
                ))}
              </span>
            </span>
          </Link>
        );
      })}
    </section>
  );
}
