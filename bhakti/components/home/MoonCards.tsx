import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { MoonArt } from "./MoonArt";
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
  ].filter(Boolean) as { key: string; art: React.ReactElement; kicker: string; title: string; sub: string; date: string; rows: string[][] }[];

  return (
    <section className="mc" aria-label={d.moon.upcomingMoon}>
      {cards.map((c) => {
        const w = when(c.date);
        return (
          <Link key={c.key} href={c.key === "ekadashi" ? `/${lang}/timings` : `/${lang}/calendar`} className={`mc-card mc-${c.key}`}>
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
