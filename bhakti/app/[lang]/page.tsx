import Link from "next/link";
import AskBand from "@/components/AskBand";
import AppComingSoon from "@/components/AppComingSoon";
import { PlayButton } from "@/components/BhajanPlayer";
import { gitaChapters, istWeekday, nameIn, playlistForDay, verseOfTheDay, verseMeaning, wordOfTheDay } from "@/lib/content";
import { isLang, num, t, type Lang } from "@/lib/i18n";
import { cityById, daysBetween, todayIn, upcomingEkadashis, upcomingMoonDays } from "@/lib/panchang";

// Re-rendered every 10 minutes so the daily word and sloka switch soon after midnight (India time).
export const revalidate = 600;

const LOCALE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", bn: "bn-IN" };

function MoonIcon({ kind }: { kind: "purnima" | "amavasya" | "ekadashi" }) {
  if (kind === "purnima") return <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" fill="none" stroke="#0e0e0e" strokeWidth="3" /><circle cx="26" cy="26" r="14" fill="#f2f0ea" stroke="#0e0e0e" strokeWidth="1" strokeDasharray="2 3" /></svg>;
  if (kind === "amavasya") return <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" fill="#0e0e0e" /></svg>;
  return <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" fill="#c4211a" /><circle cx="35" cy="22" r="18" fill="#f2f0ea" /><text x="15" y="41" textAnchor="middle" fontFamily="'Rozha One', serif" fontSize="12" fill="#f2f0ea">११</text></svg>;
}

export default function Home({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang);
  const { verse } = verseOfTheDay();
  const word = wordOfTheDay();
  // Big Devanagari word: shrink as the word gets longer so it never gets cut off.
  const bases = word.sa.replace(/[\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962\u0963]/g, "").length;
  const wordSize = `clamp(96px, ${Math.min(24, 64 / bases).toFixed(1)}vw, ${Math.round(Math.min(330, 1050 / bases))}px)`;
  const todayLabel = new Date().toLocaleDateString(LOCALE[lang], { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
  const meaning = verseMeaning(verse, lang);
  const chapters = gitaChapters();
  const city = cityById("kolkata");
  const today = todayIn(city);
  const next = upcomingEkadashis(today, city, "smarta", 1)[0];
  const moons = upcomingMoonDays(today, city, 2);
  const purnima = moons.find((m) => m.kind === "purnima");
  const amavasya = moons.find((m) => m.kind === "amavasya");
  const todayList = playlistForDay(istWeekday());
  const dateL = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString(LOCALE[lang], { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const inDays = (iso: string) => {
    const n = daysBetween(today, iso);
    if (n === 0) return d.moon.today;
    if (n === 1) return d.moon.tomorrow;
    return lang === "en" ? `in ${n} days` : `${num(n, lang)} ${d.moon.days}`;
  };

  return (
    <>
      <div className="wrap">
        <section className="hero">
          <div className="hero-word">
            <span className="mono muted">{d.home.wordLabel} · {todayLabel}</span>
            <div className="big" lang="sa" style={{ fontSize: wordSize }}>{word.sa}</div>
          </div>
          <div className="hero-text">
            <span className="mono">{word.tr}{lang === "bn" ? ` · ${word.bn}` : ""} — {word.en}</span>
            <span className="label">{d.home.thought}</span>
            <p className="claim" lang={lang}>{word.t[lang]}</p>
          </div>
        </section>

        <section className="today-sloka" aria-labelledby="today-sloka-h">
          <header>
            <h2 id="today-sloka-h">{d.home.todaySloka}</h2>
            <span className="mono muted">{d.home.slokaSub}</span>
          </header>
          <div className="today-sloka-body">
            <span className="ref mono">{d.misc.verseOfDay.replace("{c}", num(verse.chapter, lang)).replace("{v}", num(verse.verse, lang))}</span>
            <p className="sanskrit" lang="sa">{verse.devanagari}</p>
            <p className="iast">{verse.iast}</p>
            <p className="meaning" lang={meaning.lang}>{meaning.text}</p>
            <Link href={`/${lang}/gita/${verse.chapter}/${verse.verse}`} className="btn">{d.home.readVerse}</Link>
          </div>
        </section>
      </div>

      <AskBand lang={lang} />

      <div className="wrap">
        <section className="moon-row" aria-label={d.moon.upcomingMoon}>
          {next && (
            <Link href={`/${lang}/calendar`}>
              <MoonIcon kind="ekadashi" />
              <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span className="label">{d.home.nextEkadashi}</span>
                <span className="when">{lang === "en" ? next.name.en : next.name[lang]}</span>
                <span>{dateL(next.date)} · {inDays(next.date)}</span>
              </span>
            </Link>
          )}
          {purnima && (
            <Link href={`/${lang}/calendar`}>
              <MoonIcon kind="purnima" />
              <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span className="label">{d.moon.purnima}</span>
                <span className="when">{dateL(purnima.date)}</span>
                <span>{inDays(purnima.date)}</span>
              </span>
            </Link>
          )}
          {amavasya && (
            <Link href={`/${lang}/calendar`}>
              <MoonIcon kind="amavasya" />
              <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span className="label">{d.moon.amavasya}</span>
                <span className="when">{dateL(amavasya.date)}</span>
                <span>{inDays(amavasya.date)}</span>
              </span>
            </Link>
          )}
        </section>
        <p className="mono" style={{ margin: "12px 0 0", display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between" }}>
          <span className="muted">{city.name} · {d.calendar.smarta}</span>
          <Link href={`/${lang}/calendar#reminders`} style={{ textDecoration: "underline" }}>{d.moon.remind} →</Link>
        </p>

        <section className="today-bhajan" aria-label={d.bhajan.todayFor}>
          <span className="deva" lang="hi">{todayList.deva}</span>
          <span style={{ display: "flex", flexDirection: "column", gap: 4, flex: "1 1 220px" }}>
            <span className="label">{d.bhajan.todayFor}</span>
            <b style={{ fontSize: 24, fontWeight: 900 }}>{todayList.title[lang]}</b>
            <span className="muted">{todayList.desc[lang]}</span>
          </span>
          <span style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <PlayButton source={{ id: todayList.slug, videos: todayList.videos, list: todayList.list }} label={todayList.title[lang]} text={d.bhajan.play} />
            <Link href={`/${lang}/bhajan`} className="mono" style={{ textDecoration: "underline" }}>{d.nav.bhajan} →</Link>
          </span>
        </section>

        <section className="chapters">
          <div className="count"><b>18</b><span>{d.home.chapters}<br />{d.home.verses}</span></div>
          <ol className="ch-list">
            {chapters.map((c) => (
              <li key={c.n}>
                <Link href={`/${lang}/gita/${c.n}`}>
                  <span className="n">{String(c.n).padStart(2, "0")}</span>
                  <span className="t"><b>{nameIn(c, lang)}</b><small lang="sa">{c.sa}</small></span>
                  <span className="c">{num(c.verses, lang)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section className="tiles">
          <Link href={`/${lang}/ramayana`}><span className="label">{d.home.ramayana}</span><span className="big">{lang === "en" ? "7 kandas" : lang === "hi" ? "7 काण्ड" : "৭ কাণ্ড"}</span><span className="mono">{d.home.ramayanaLink}</span></Link>
          <Link href={`/${lang}/mahabharata`}><span className="label">{d.home.mahabharata}</span><span className="big">{lang === "en" ? "18 parvas" : lang === "hi" ? "18 पर्व" : "১৮ পর্ব"}</span><span className="mono">{d.home.mahabharataLink}</span></Link>
          <Link href={`/${lang}/chalisa`}><span className="label">{d.home.chalisa}</span><span className="big" lang="hi">जय हनुमान</span><span className="mono">{d.home.chalisaLink}</span></Link>
          <Link href={`/${lang}/vastu`}><span className="label">{d.home.vastu}</span><span className="big">{lang === "en" ? "8 directions" : lang === "hi" ? "8 दिशाएँ" : "৮ দিক"}</span><span className="mono">{d.home.vastuLink}</span></Link>
          <Link href={`/${lang}/shop`}><span className="label">{d.nav.shop.toUpperCase()}</span><span className="big">{d.shop.pdf} · {d.shop.jewelry}</span><span className="mono">purnotashaj.shop →</span></Link>
        </section>

        <AppComingSoon lang={lang} />
      </div>
    </>
  );
}
