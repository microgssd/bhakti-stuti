import Link from "next/link";
import GitaSa, { saText } from "@/components/gita/GitaSa";
import { toIast } from "@/lib/iast";
import FeelToday from "@/components/home/FeelToday";
import { feelings, feelT } from "@/lib/feelings";
import AppBand from "@/components/home/AppBand";
import FitWord from "@/components/FitWord";
import HomeQuizTease from "@/components/quiz/HomeQuizTease";
import { GitaPlay } from "@/components/gita/GitaAudio";
import TimeHero from "@/components/home/TimeHero";
import StoryDrift from "@/components/home/StoryDrift";
import VastuCompass from "@/components/home/VastuCompass";
import GranthBento from "@/components/home/GranthBento";
import MoonCards from "@/components/home/MoonCards";
import MissionBand from "@/components/home/MissionBand";
import { listStories, t3 } from "@/lib/katha";
import { kt, fillK } from "@/lib/i18n-katha";
import { PlayButton } from "@/components/BhajanPlayer";
import { darshanOfDay } from "@/lib/darshan";
import { gitaBengaliScript, gitaChapters, istDayNumber, istWeekday, nameIn, playlistForDay, scriptureLabel, verseOfTheDay, verseMeaning, wordOfTheDay } from "@/lib/content";
import { isLang, num, t, type Lang } from "@/lib/i18n";
import { CITIES, cityById, daysBetween, todayIn, upcomingEkadashis, upcomingMoonDays } from "@/lib/panchang";
import { products, vastu } from "@/lib/content";
import { authEnabled } from "@/lib/supabase/server";
import { coverUrl, pickName, shopCatalog } from "@/lib/pdf-shop";
import { ht } from "@/lib/i18n-home";
import { VIDHIS, vidhiBySlug } from "@/lib/vidhi";
import { L } from "@/lib/vidhi/types";
import { nextDates } from "@/lib/vidhi/server";
import HinduIcon from "@/components/icons/HinduIcon";
import VidhiArt from "@/components/icons/VidhiArt";
import { pageMeta } from "@/lib/site";
import type { Metadata } from "next";
import BhajanInApp from "@/components/BhajanInApp";
import { SHOW } from "@/lib/switches";
// Re-rendered every 10 minutes so the daily word and sloka switch soon after midnight (India time).
export const revalidate = 600;

const HOME_SEO = {
  en: { title: "Bhakti-Stuti — Bhagavad Gita, Ramayana, Mahabharata, Ekadashi & Shree AI", desc: "Read the Bhagavad Gita verse by verse with meaning, the Ramayana, Mahabharata and Chanakya Niti, find Ekadashi and Purnima dates for your city, and ask Shree AI — in English, Hindi and Bangla." },
  hi: { title: "भक्ति-स्तुति — भगवद्गीता, रामायण, महाभारत, एकादशी और श्री AI", desc: "भगवद्गीता के हर श्लोक का अर्थ, रामायण, महाभारत और चाणक्य नीति पढ़ें, अपने शहर की एकादशी व पूर्णिमा तिथि जानें और श्री AI से पूछें — हिंदी, अंग्रेज़ी और बांग्ला में।" },
  bn: { title: "ভক্তি-স্তুতি — ভগবদ্গীতা, রামায়ণ, মহাভারত, একাদশী ও শ্রী AI", desc: "ভগবদ্গীতার প্রতিটি শ্লোকের অর্থ, রামায়ণ, মহাভারত ও চাণক্য নীতি পড়ুন, আপনার শহরের একাদশী ও পূর্ণিমার তিথি জানুন এবং শ্রী AI-কে জিজ্ঞেস করুন — বাংলা, হিন্দি ও ইংরেজিতে।" },
} as const;

/** Shows the painting, word and sloka for today's date in India; runs inline, before the page is painted. */
const KRISHNA = { en: "Shri Krishna", hi: "श्रीकृष्ण", bn: "শ্রীকৃষ্ণ" } as const;
const DAY_PICK = `(function(){try{var d=new Date(Date.now()+19800000).toISOString().slice(0,10);var s=document.currentScript.parentNode;var b=s.querySelectorAll('[data-day]');var m=false;for(var i=0;i<b.length;i++)if(b[i].getAttribute('data-day')===d)m=true;if(!m)return;for(var j=0;j<b.length;j++){if(b[j].getAttribute('data-day')===d)b[j].removeAttribute('hidden');else b[j].setAttribute('hidden','')}}catch(e){}})();`;

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  return pageMeta(lang, "", { title: HOME_SEO[lang].title, description: HOME_SEO[lang].desc, absoluteTitle: true });
}

const LOCALE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", bn: "bn-IN" };

function MoonIcon({ kind }: { kind: "purnima" | "amavasya" | "ekadashi" }) {
  if (kind === "purnima") return <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" fill="none" stroke="#0e0e0e" strokeWidth="3" /><circle cx="26" cy="26" r="14" fill="#f2f0ea" stroke="#0e0e0e" strokeWidth="1" strokeDasharray="2 3" /></svg>;
  if (kind === "amavasya") return <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" fill="#0e0e0e" /></svg>;
  return <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" fill="#c4211a" /><circle cx="35" cy="22" r="18" fill="#f2f0ea" /><text x="15" y="41" textAnchor="middle" fontFamily="'Rozha One', serif" fontSize="12" fill="#f2f0ea">११</text></svg>;
}

const HX = {
  en: { tonight: "Tonight's story", vastuTitle: "Every direction has a purpose", centre: "Centre" },
  hi: { tonight: "आज रात की कहानी", vastuTitle: "हर दिशा का अपना उद्देश्य है", centre: "मध्य" },
  bn: { tonight: "আজ রাতের গল্প", vastuTitle: "প্রতিটি দিকের নিজস্ব উদ্দেশ্য আছে", centre: "মধ্য" },
} as const;

const HH = {
  en: { word: "Word of the day", puja: "Morning Puja Mode", japa: "Begin 108 Japa", sloka: "Sloka of the day", read: "Read Verse & Meaning", bg: "BG", play: "Play today’s sloka", japaS: "108 Japa", gita: "Gita" },
  hi: { word: "आज का शब्द", puja: "प्रातः पूजा", japa: "108 जप आरम्भ करें", sloka: "आज का श्लोक", read: "श्लोक और अर्थ पढ़ें", bg: "गीता", play: "आज का श्लोक सुनें", japaS: "108 जप", gita: "गीता" },
  bn: { word: "আজকের শব্দ", puja: "প্রভাতী পূজা", japa: "১০৮ জপ শুরু করুন", sloka: "আজকের শ্লোক", read: "শ্লোক ও অর্থ পড়ুন", bg: "গীতা", play: "আজকের শ্লোক শুনুন", japaS: "১০৮ জপ", gita: "গীতা" },
} as const;

/** Keeps the closing danda on the line of its last word. */
const glue = <T extends string | undefined>(x: T) => x?.replace(/ +([।॥])/g, "\u00a0$1") as T;

/** The leaf brackets in the four corners of a hero panel. */
function Corners() {
  return <>{["tl", "tr", "bl", "br"].map((c) => (
    <svg key={c} className={`nh-co c-${c}`} viewBox="0 0 70 70" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2 68V20C2 10 10 2 20 2H68M10 68V28C10 18 18 10 28 10H68" /><path d="M14 14C26 16 32 24 32 34C22 34 14 26 14 14Z" /></svg>
  ))}</>;
}

export default async function Home(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang);
  // Yesterday, today and tomorrow (India time) are all in the page; a tiny script shows the right one, so a cached
  // copy of this page never shows yesterday's word or sloka after midnight. The app picks by the same day number.
  const nowMs = Date.now();
  const days = [-1, 0, 1].map((k) => {
    const at = new Date(nowMs + k * 86400000);
    const { verse } = verseOfTheDay(at);
    const word = wordOfTheDay(at);
    return {
      iso: new Date(at.getTime() + 5.5 * 3600_000).toISOString().slice(0, 10), today: k === 0, pic: darshanOfDay(istDayNumber(at)),
      verse, word, wordSource: scriptureLabel(word.src, lang), meaning: verseMeaning(verse, lang),
      weekdayLabel: at.toLocaleDateString(LOCALE[lang], { weekday: "long", timeZone: "Asia/Kolkata" }),
    };
  });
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
      <div className="home-warm"><div className="wrap">
        <section className="nh">
          <div className="nh-tm">
            {days.map(({ iso, today: isToday, pic }) => (
              <picture className="nh-pic" data-day={iso} key={iso} hidden={!isToday} suppressHydrationWarning>
                <source media="(max-width: 900px)" srcSet={`/img/darshan/${pic.id}-wide.webp`} />
                <img src={`/img/darshan/${pic.id}.webp`} alt={pic.name[lang]} width={840} height={1024} loading={isToday ? "eager" : "lazy"} decoding="async" fetchPriority={isToday ? "high" : "auto"} />
              </picture>
            ))}
            <TimeHero lang={lang} cities={CITIES} />
          </div>
          {days.map(({ iso, today: isToday, verse, word, wordSource, meaning }) => (
          <div className="hh-day" data-day={iso} key={iso} hidden={!isToday} suppressHydrationWarning>
            {/* Phones: two small cards and two buttons, so Shree AI shows without scrolling. */}
            <div className="mh">
              <details className="mh-w">
                <summary>
                  <small>{HH[lang].word}</small>
                  <FitWord className="mh-big" text={lang === "bn" ? word.bn : word.sa} lang={lang === "bn" ? "bn" : "sa"} max={33} min={17} />
                  <span>{word.m[lang]}</span>
                </summary>
                <p className="mh-tr">{word.tr}{wordSource ? `, ${wordSource}` : ""}</p>
                <p lang={lang}>{word.t[lang]}</p>
              </details>
              <Link className="mh-s" href={`/${lang}/gita/${verse.chapter}/${verse.verse}`}>
                <small>{HH[lang].sloka}</small>
                <b>{HH[lang].gita} {num(verse.chapter, lang)}.{num(verse.verse, lang)}</b>
                <span lang={meaning.lang}>{meaning.text}</span>
              </Link>
              <GitaPlay lang={lang} vref={`${verse.chapter}.${verse.verse}`} queue={[`${verse.chapter}.${verse.verse}`]} wide label={HH[lang].play}
                fallback={<Link href={`/${lang}/gita/${verse.chapter}/${verse.verse}`} className="ga-wide">{HH[lang].read}</Link>} />
              <Link href={`/${lang}/japa`} className="mh-j">{HH[lang].japaS}</Link>
            </div>
            <div className="nh-w">
              <Corners />
              <div className="nh-top"><span>{HH[lang].word}</span>{wordSource && <span className="nh-pill">{wordSource}</span>}</div>
              <div className="nh-fit"><FitWord className="nh-big" text={lang === "bn" ? word.bn : word.sa} lang={lang === "bn" ? "bn" : "sa"} max={92} min={52} /></div>
              <p className="nh-tr">{word.tr}, {word.m[lang]}</p>
              <p className="nh-th" lang={lang}>{word.t[lang]}</p>
              <div className="nh-bt">
                <Link href={`/${lang}/vidhi/daily-puja`} className="nh-go gold"><HinduIcon name="diya" size={18} /> {HH[lang].puja}</Link>
                <Link href={`/${lang}/japa`} className="nh-go line"><HinduIcon name="mala" size={18} /> {HH[lang].japa}</Link>
              </div>
            </div>
            <div className="nh-s">
              <Corners />
              <div className="nh-top"><span>{HH[lang].sloka}</span><Link href={`/${lang}/gita/${verse.chapter}/${verse.verse}`} className="nh-pill">{HH[lang].bg} {num(verse.chapter, lang)}.{num(verse.verse, lang)}</Link></div>
              <div className="nh-bd">
                <div>
                  <GitaSa className="nh-sa" text={saText(glue(verse.devanagari), glue(gitaBengaliScript(verse.ref)))} />
                  <p className="nh-ia gs-pron" lang="sa-Latn">{toIast(verse.devanagari).replace(/ +(\|)/g, "\u00a0$1")}</p>
                </div>
                <div>
                  <p className="nh-me" lang={meaning.lang}>{meaning.text}</p>
                  <Link href={`/${lang}/gita/${verse.chapter}/${verse.verse}`} className="nh-go red">{HH[lang].read}</Link>
                </div>
              </div>
            </div>
          </div>
          ))}
          <script dangerouslySetInnerHTML={{ __html: DAY_PICK }} />
        </section>
      </div></div>

      {/* Krishna beside the feelings; the other painting on days when the hero already shows this one. */}
      <FeelToday lang={lang} tx={feelT(lang)} list={feelings(lang, stories.map((x) => ({ slug: x.slug, title: t3(x.title, lang), minutes: x.minutes })))}
        pic={{ id: days.find((x) => x.today)?.pic.id === "krishna-bansuri" ? "krishna-varad" : "krishna-bansuri", name: KRISHNA[lang] }} />

      <div className="wrap">
        <MoonCards lang={lang} today={today} next={next} purnima={purnima} amavasya={amavasya} />
        <p className="mono" style={{ margin: "12px 0 0", display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between" }}>
          <span className="muted">{city.name} · {d.calendar.smarta}</span>
          <Link href={`/${lang}/calendar#reminders`} style={{ textDecoration: "underline" }}>{d.moon.remind} →</Link>
        </p>

        {!SHOW.youtube && <BhajanInApp lang={lang} />}
        {SHOW.youtube && <section className="today-bhajan" aria-label={d.bhajan.todayFor}>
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
        </section>}

        <GranthBento lang={lang} />

        <AppBand lang={lang} />

        <HomeQuizTease lang={lang} />

        {stories.length > 0 && (
          <section className="kt2" aria-labelledby="katha-h">
            <span className="kt2-stars" aria-hidden="true" /><span className="kt2-moon" aria-hidden="true" />
            <header className="kt2-head">
              <div>
                <span className="kt2-kick">{kt(lang).teaseTitle}</span>
                <h2 id="katha-h">{HX[lang].tonight}</h2>
                <p>{kt(lang).teaseSub}</p>
              </div>
              <Link className="kt2-all" href={`/${lang}/katha`}>{kt(lang).more} →</Link>
            </header>
            <StoryDrift label={kt(lang).teaseTitle} cards={stories.slice(0, 10).map((s) => ({
              href: `/${lang}/katha/${s.slug}`, img: s.cover?.thumb, title: t3(s.title, lang),
              tags: [fillK(kt(lang).min, { n: num(s.minutes, lang) }), fillK(kt(lang).ages, { n: num(s.age, lang) })],
            }))} />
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

        <section className="va2" aria-labelledby="va-h">
          <VastuCompass pick="NE" centreLabel={HX[lang].centre}
            dirs={vd.directions.map((x) => ({ code: x.code, label: x.code === "C" ? HX[lang].centre : x.code, sa: x.sa, name: x.name[lang], element: x.element[lang], room: x.room[lang], text: x.text[lang] }))}
            head={<header className="va2-head"><span className="va2-kick">{h.vastu}</span><h2 id="va-h">{HX[lang].vastuTitle}</h2><p>{h.vastuSub}</p></header>}
            foot={<Link className="va2-go" href={`/${lang}/vastu`}>{h.vastuMore} →</Link>} />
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

      </div>
      {SHOW.seva && <MissionBand lang={lang} />}
    </>
  );
}
