import Link from "next/link";
import AskBand from "@/components/AskBand";
import AppNudge from "@/components/AppNudge";
import HomeQuizTease from "@/components/quiz/HomeQuizTease";
import { listStories, t3 } from "@/lib/katha";
import { kt, fillK } from "@/lib/i18n-katha";
import { PlayButton } from "@/components/BhajanPlayer";
import { gitaChapters, istWeekday, nameIn, playlistForDay, scriptureLabel, verseOfTheDay, verseMeaning, wordOfTheDay } from "@/lib/content";
import { isLang, num, t, type Lang } from "@/lib/i18n";
import { cityById, daysBetween, todayIn, upcomingEkadashis, upcomingMoonDays } from "@/lib/panchang";
import { products, vastu } from "@/lib/content";
import { authEnabled } from "@/lib/supabase/server";
import { coverUrl, pickName, shopCatalog } from "@/lib/pdf-shop";
import { ht } from "@/lib/i18n-home";
import { VIDHIS, vidhiBySlug } from "@/lib/vidhi";
import { L } from "@/lib/vidhi/types";
import { nextDates } from "@/lib/vidhi/server";
import HinduIcon from "@/components/icons/HinduIcon";
import VidhiArt from "@/components/icons/VidhiArt";

// Re-rendered every 10 minutes so the daily word and sloka switch soon after midnight (India time).
export const revalidate = 600;

const LOCALE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", bn: "bn-IN" };

function MoonIcon({ kind }: { kind: "purnima" | "amavasya" | "ekadashi" }) {
  if (kind === "purnima") return <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" fill="none" stroke="#0e0e0e" strokeWidth="3" /><circle cx="26" cy="26" r="14" fill="#f2f0ea" stroke="#0e0e0e" strokeWidth="1" strokeDasharray="2 3" /></svg>;
  if (kind === "amavasya") return <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" fill="#0e0e0e" /></svg>;
  return <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" fill="#c4211a" /><circle cx="35" cy="22" r="18" fill="#f2f0ea" /><text x="15" y="41" textAnchor="middle" fontFamily="'Rozha One', serif" fontSize="12" fill="#f2f0ea">११</text></svg>;
}

export default async function Home({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang);
  const { verse } = verseOfTheDay();
  const word = wordOfTheDay();
  // Big Devanagari word: shrink as the word gets longer so it never gets cut off. Sizing follows the longest
  // word, since a short saying (two or three words) wraps onto lines.
  const bases = Math.max(1, ...(lang === "bn" ? word.bn : word.sa).split(/\s+/).map((part) => part.replace(/[\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962\u0963\u0981-\u0983\u09BC\u09BE-\u09CD\u09D7]/g, "").length));
  const wordSize = `clamp(${Math.round(Math.min(96, 300 / bases))}px, ${Math.min(24, 64 / bases).toFixed(1)}vw, ${Math.round(Math.min(330, 1050 / bases))}px)`;
  const wordSource = scriptureLabel(word.src, lang);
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
  const h = ht(lang);
  const dates = await nextDates("kolkata");
  const stories = await listStories().catch(() => []);
  const upcoming = Object.entries(dates)
    .filter(([slug]) => { const v = vidhiBySlug(slug); return v && ["festivals", "bengali"].includes(v.cat); })
    .sort((a, b) => a[1].localeCompare(b[1])).slice(0, 4)
    .map(([slug, date]) => ({ v: vidhiBySlug(slug)!, date }));
  const vd = vastu();
  const vastuPick = ["NE", "SE", "SW", "N"].map((c) => vd.directions.find((x) => x.code === c)).filter(Boolean) as typeof vd.directions;
  const books = authEnabled()
    ? (await shopCatalog()).slice(0, 4).map((p) => ({ key: p.slug, name: pickName(p.name, lang), price: p.price, img: coverUrl(p.cover_path) }))
    : products().filter((p) => p.category === "pdf").slice(0, 4).map((p) => ({ key: p.slug, name: p.name[lang], price: p.price, img: p.image }));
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
            <div className="big" lang={lang === "bn" ? "bn" : "sa"} style={{ fontSize: wordSize }}>{lang === "bn" ? word.bn : word.sa}</div>
          </div>
          <div className="hero-text">
            <span className="mono">{lang === "en" ? `${word.tr} — ${word.m.en}` : `${word.tr} · ${word.m[lang]}`}</span>
            <span className="label">{d.home.thought}</span>
            <p className="claim" lang={lang}>{word.t[lang]}</p>
            {wordSource && <span className="mono muted word-src">— {wordSource}</span>}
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
            {chapters.slice(0, 6).map((c) => (
              <li key={c.n}>
                <Link href={`/${lang}/gita/${c.n}`}>
                  <span className="n">{String(c.n).padStart(2, "0")}</span>
                  <span className="t"><b>{nameIn(c, lang)}</b><small lang="sa">{c.sa}</small></span>
                  <span className="c">{num(c.verses, lang)}</span>
                </Link>
              </li>
            ))}
          </ol>
          <Link className="see-more" href={`/${lang}/gita`}>{h.gitaMore} →</Link>
        </section>

        <HomeQuizTease lang={lang} />

        {stories.length > 0 && (
          <section className="home-block" aria-labelledby="katha-h">
            <header className="hb-head">
              <h2 id="katha-h">{kt(lang).teaseTitle}</h2>
              <p className="muted">{kt(lang).teaseSub}</p>
            </header>
            <div className="kt-grid">
              {stories.slice(0, 4).map((s) => (
                <Link key={s.slug} href={`/${lang}/katha/${s.slug}`} className="kt-card">
                  {s.cover ? <img src={s.cover.thumb} alt="" width={336} height={196} loading="lazy" /> : <div className="kt-noimg" aria-hidden="true">ॐ</div>}
                  <div className="kt-body"><b>{t3(s.title, lang)}</b><span className="mono muted">{fillK(kt(lang).min, { n: num(s.minutes, lang) })} · {fillK(kt(lang).ages, { n: num(s.age, lang) })}</span></div>
                </Link>
              ))}
            </div>
            <Link className="see-more" href={`/${lang}/katha`}>{kt(lang).more} →</Link>
          </section>
        )}

        <section className="home-block" aria-labelledby="up-h">
          <header className="hb-head">
            <h2 id="up-h"><HinduIcon name="diya" size={34} /> {h.upcoming}</h2>
            <p className="muted">{h.upcomingSub}</p>
          </header>
          <div className="up-grid">
            {upcoming.map(({ v, date }) => (
              <Link key={v.slug} href={`/${lang}/vidhi/${v.slug}`} className="vidhi-card">
                <VidhiArt main={v.art.main} left={v.art.left} right={v.art.right} tone={v.art.tone} height={104} />
                <div className="vc-body">
                  <span className="vc-meta">{dateL(date)} · {inDays(date)}</span>
                  <b>{L(v.name, lang)}</b>
                </div>
              </Link>
            ))}
          </div>
          <Link className="see-more" href={`/${lang}/vidhi`}>{h.allVidhi.replace("{n}", num(VIDHIS.length, lang))} →</Link>
        </section>

        <section className="home-block" aria-labelledby="ex-h">
          <header className="hb-head">
            <h2 id="ex-h"><HinduIcon name="om" size={34} /> {h.explore}</h2>
            <p className="muted">{h.exploreSub}</p>
          </header>
          <div className="explore-grid">
            {h.tiles.map(([href, icon, title, line]) => (
              <Link key={href} href={`/${lang}/${href}`} className="ex-card">
                <span className="ex-icon"><HinduIcon name={icon} size={40} /></span>
                <b>{title}</b>
                <span>{line}</span>
                <span className="ex-more">{h.seeMore} →</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="home-block" aria-labelledby="va-h">
          <header className="hb-head">
            <h2 id="va-h"><HinduIcon name="home" size={34} /> {h.vastu}</h2>
            <p className="muted">{h.vastuSub}</p>
          </header>
          <div className="vastu-glimpse">
            {vastuPick.map((x) => (
              <Link key={x.code} href={`/${lang}/vastu`} className="vg-card">
                <span className="vg-code">{x.code}</span>
                <b>{x.name[lang]}</b>
                <span className="muted">{x.element[lang]} · {x.room[lang]}</span>
              </Link>
            ))}
          </div>
          <Link className="see-more" href={`/${lang}/vastu`}>{h.vastuMore} →</Link>
        </section>

        {books.length > 0 && (
          <section className="home-block" aria-labelledby="pdf-h">
            <header className="hb-head">
              <h2 id="pdf-h"><HinduIcon name="book" size={34} /> {h.pdfs}</h2>
              <p className="muted">{h.pdfsSub}</p>
            </header>
            <div className="book-row">
              {books.map((b) => (
                <Link key={b.key} href={`/${lang}/shop`} className="book-card">
                  <span className="bc-cover">{b.img ? <img src={b.img} alt="" loading="lazy" /> : <HinduIcon name="book" size={56} />}</span>
                  <b>{b.name}</b>
                  {b.price != null && <span className="mono">₹{num(b.price.toLocaleString("en-IN"), lang)}</span>}
                </Link>
              ))}
            </div>
            <Link className="see-more" href={`/${lang}/shop`}>{h.pdfsMore} →</Link>
          </section>
        )}

        <AppNudge lang={lang} />
      </div>
    </>
  );
}
