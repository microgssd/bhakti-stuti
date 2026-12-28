import { pathForFestival, pathHref } from "@/lib/path-texts";
import type { Metadata } from "next";
import Link from "next/link";
import { unstable_cache } from "next/cache";
import { isLang, type Lang } from "@/lib/i18n";
import { pt } from "@/lib/i18n-practice";
import { currentMember, istDay } from "@/lib/member";
import { supabaseAdmin } from "@/lib/supabase/server";
import { cityById, CITIES } from "@/lib/panchang";
import { KAAL_NAME } from "@/lib/festivals";
import { addDays, kitBySlug, kitsInRange, type Occurrence } from "@/lib/festival-kits";
import { REGION, samagriOf, stepsOf, kaalOf } from "@/lib/vidhi";
import { L } from "@/lib/vidhi/types";
import { MemberLocked } from "@/components/practice/MemberLocked";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import FestivalCalendar from "@/components/FestivalCalendar";

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/festivals"][lang];
  return pageMeta(lang, "/festivals", { title: c.title, description: c.desc, image: c.image });
}
export const dynamic = "force-dynamic";

/** Festivals in a range for one city, worked out once a day per city and range (not per visitor). */
const occurrences = unstable_cache(async (cityId: string, from: string, to: string) => kitsInRange(cityId, from, to), ["festival-kits-range"], { revalidate: 86400 });

const T = {
  en: {
    city: "City", from: "From", to: "To", show: "Show festivals", quick: "Quick ranges",
    q30: "Next 30 days", q90: "Next 3 months", qYear: "Rest of this year", q12: "Next 12 months",
    found: "{n} festivals between {a} and {b}", none: "No festivals in these dates. Try a longer range.",
    window: "Tithi", key: "Main time", days: "Days", region: "Observed in",
    about: "About the festival", samagri: "Samagri", steps: "Puja steps", mantra: "Main mantra", bhog: "Bhog & prasad",
    dos: "Do", donts: "Don't", tips: "Good to know", fullVidhi: "Full step-by-step vidhi with Puja mode", lockedKit: "Samagri, steps, mantra, bhog and dos & don'ts are for members.",
    note: "Dates are calculated for the city shown and are a guide; local custom and your panchang or temple decide.", calendar: "Festival calendar", list: "Festival kits",
  },
  hi: {
    city: "शहर", from: "से", to: "तक", show: "पर्व दिखाएँ", quick: "झटपट अवधि",
    q30: "अगले 30 दिन", q90: "अगले 3 महीने", qYear: "इस वर्ष का शेष", q12: "अगले 12 महीने",
    found: "{a} से {b} के बीच {n} पर्व", none: "इन तिथियों में कोई पर्व नहीं। लंबी अवधि चुनें।",
    window: "तिथि", key: "मुख्य समय", days: "दिन", region: "कहाँ मनाया जाता है",
    about: "पर्व के बारे में", samagri: "पूजा सामग्री", steps: "पूजा विधि", mantra: "मुख्य मंत्र", bhog: "भोग और प्रसाद",
    dos: "करें", donts: "न करें", tips: "जानने योग्य", fullVidhi: "पूजा मोड सहित पूरी विधि", lockedKit: "सामग्री, विधि, मंत्र, भोग और करें-न करें सदस्यों के लिए हैं।",
    note: "तिथियाँ दिखाए गए शहर के लिए गणना की गई हैं और मार्गदर्शन हेतु हैं; स्थानीय परंपरा और आपका पंचांग या मंदिर ही निर्णायक हैं।", calendar: "पर्व कैलेंडर", list: "पर्व किट",
  },
  bn: {
    city: "শহর", from: "থেকে", to: "পর্যন্ত", show: "উৎসব দেখান", quick: "দ্রুত সময়সীমা",
    q30: "পরের ৩০ দিন", q90: "পরের ৩ মাস", qYear: "এ বছরের বাকি", q12: "পরের ১২ মাস",
    found: "{a} থেকে {b}-এর মধ্যে {n}টি উৎসব", none: "এই তারিখগুলিতে কোনো উৎসব নেই। বড় সময়সীমা বেছে নিন।",
    window: "তিথি", key: "মূল সময়", days: "দিন", region: "কোথায় পালিত",
    about: "উৎসবের কথা", samagri: "পূজার সামগ্রী", steps: "পূজাবিধি", mantra: "মূল মন্ত্র", bhog: "ভোগ ও প্রসাদ",
    dos: "করুন", donts: "করবেন না", tips: "জেনে রাখুন", fullVidhi: "পূজা মোড সহ পুরো বিধি", lockedKit: "সামগ্রী, বিধি, মন্ত্র, ভোগ আর করণীয়-বর্জনীয় সদস্যদের জন্য।",
    note: "তারিখগুলি দেখানো শহরের জন্য গণনা করা ও নির্দেশিকা মাত্র; স্থানীয় রীতি আর আপনার পঞ্জিকা বা মন্দিরই চূড়ান্ত।", calendar: "উৎসব ক্যালেন্ডার", list: "উৎসব কিট",
  },
};
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
const isDay = (s?: string) => Boolean(s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)));
/** "Durga Puja" from "Durga Puja (Shashthi to Dashami)" or "Maha Shivratri — four prahar puja". */
const shortName = (s: string) => s.split(" — ")[0].split(" (")[0].split(/ and | और | ও /)[0];

export default async function FestivalsPage(
  props: { params: Promise<{ lang: string }>; searchParams: Promise<{ city?: string; from?: string; to?: string }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const p = pt(lang), t = T[lang];
  const m = await currentMember();
  let cityId = CITIES.some((c) => c.id === searchParams.city) ? searchParams.city! : null;
  if (!cityId && m) {
    const { data } = await supabaseAdmin().from("reminder_prefs").select("city").eq("user_id", m.user.id).maybeSingle();
    cityId = data?.city ?? null;
  }
  const city = cityById(cityId ?? "kolkata");

  // Date range: default today → 3 months; at most 13 months; swapped if reversed.
  const today = istDay();
  let from = isDay(searchParams.from) ? searchParams.from! : today;
  let to = isDay(searchParams.to) ? searchParams.to! : addDays(from, 90);
  if (to < from) [from, to] = [to, from];
  if (Date.parse(to) - Date.parse(from) > 396 * 86400_000) to = addDays(from, 396);
  const occ = await occurrences(city.id, from, to);

  const loc = lang === "en" ? "en-IN" : lang === "hi" ? "hi-IN" : "bn-IN";
  const day = (d: string, long = true) => new Date(d + "T12:00:00Z").toLocaleDateString(loc, long ? { weekday: "short", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" } : { day: "numeric", month: "short", timeZone: "UTC" });
  const time = (iso: string) => new Date(iso).toLocaleString(loc, { timeZone: city.tz, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const range = (o: Occurrence) => (o.start === o.end ? day(o.start) : `${day(o.start)} – ${day(o.end)}`);
  const q = (a: string, b: string) => `/${lang}/festivals?city=${city.id}&from=${a}&to=${b}`;
  const year = today.slice(0, 4);

  const marks = occ.map((o) => {
    const k = kitBySlug(o.slug)!;
    return { id: `${o.slug}-${o.date}`, name: shortName(L(k.v.name, lang)), start: o.start, end: o.end, main: o.date, tone: k.v.art.tone };
  });

  return (
    <div className="wrap" style={{ paddingBottom: 56 }}>
      <header className="page-top">
        <span className="label">★ {p.forMembers}{m && <> · <Link href={`/${lang}/practice`}>{p.myPractice}</Link></>}</span>
        <h1>{p.festivals}</h1>
        <p>{p.festivalsSub}</p>
      </header>

      <form method="get" className="fest-range" aria-label={t.calendar}>
        <label><span>{t.city}</span><select name="city" defaultValue={city.id}>{CITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label><span>{t.from}</span><input type="date" name="from" defaultValue={from} required /></label>
        <label><span>{t.to}</span><input type="date" name="to" defaultValue={to} required /></label>
        <button className="btn solid" type="submit">{t.show}</button>
      </form>
      <p className="fest-quick" aria-label={t.quick}>
        <Link href={q(today, addDays(today, 30))}>{t.q30}</Link>
        <Link href={q(today, addDays(today, 90))}>{t.q90}</Link>
        <Link href={q(today, `${year}-12-31`)}>{t.qYear}</Link>
        <Link href={q(today, addDays(today, 365))}>{t.q12}</Link>
      </p>

      <h2 className="fest-h2">{t.calendar}</h2>
      <p className="mono" style={{ fontSize: 13, margin: "0 0 12px" }}>{occ.length ? fill(t.found, { n: occ.length, a: day(from), b: day(to) }) : t.none} · {city.name}</p>
      <FestivalCalendar from={from} to={to} lang={lang} marks={marks} />

      <h2 className="fest-h2">{t.list}</h2>
      {!m && occ.length > 0 && <MemberLocked lang={lang} />}
      <div className="festivals">
        {occ.map((o) => {
          const k = kitBySlug(o.slug)!;
          const v = k.v;
          const kaal = kaalOf(v);
          return (
            <section key={`${o.slug}-${o.date}`} className="festival" id={`${o.slug}-${o.date}`}>
              <header>
                <span className="label">{v.deity ? L(v.deity, lang) : ""}{v.deity ? " · " : ""}{L(REGION[v.region], lang)}</span>
                <h2>{L(v.name, lang)}</h2>
                <p className="fest-date"><b>{range(o)}</b> · {city.name}{o.start !== o.end && <span className="muted"> · {Math.round((Date.parse(o.end) - Date.parse(o.start)) / 86400_000) + 1} {t.days}</span>}</p>
                <p className="muted" style={{ margin: "4px 0" }}>{L(v.timing, lang)}</p>
                {o.tithiStart && o.tithiEnd && <p className="mono" style={{ fontSize: 13, margin: "4px 0" }}>{t.window}: {time(o.tithiStart)} – {time(o.tithiEnd)}{kaal && <> · {t.key}: {KAAL_NAME[kaal][lang]}</>}</p>}
                {v.note && <p className="notice" style={{ margin: "8px 0 0" }}>{L(v.note, lang)}</p>}
              </header>
              <div className="fest-about">
                <h3>{t.about}</h3>
                <p>{L(v.about, lang)}</p>
              </div>
              {m ? (
                <div className="fest-kit members-only"><span className="mo-badge">★ {p.forMembers}</span>
                  <div>
                    <h3>{t.samagri}</h3>
                    <ul>{samagriOf(v, lang).map((s) => <li key={s.id}>{s.name}</li>)}</ul>
                    {v.bhog && <><h3>{t.bhog}</h3><p>{L(v.bhog, lang)}</p></>}
                    <h3>{t.mantra}</h3>
                    <p className="sanskrit" lang="sa">{v.mantra}</p>
                  </div>
                  <div>
                    <h3>{t.steps}</h3>
                    <ol className="fest-steps">
                      {stepsOf(v, lang).map((s, i) => (
                        <li key={i}><b>{s.title}</b><span>{s.body}</span>{s.mantra && <span className="sanskrit" lang="sa">{s.mantra}</span>}</li>
                      ))}
                    </ol>
                  </div>
                  <div className="fest-dos">
                    {v.dos.length > 0 && <div><h3>✓ {t.dos}</h3><ul>{v.dos.map((d) => <li key={d[0]}>{L(d, lang)}</li>)}</ul></div>}
                    {v.donts.length > 0 && <div><h3>✗ {t.donts}</h3><ul>{v.donts.map((d) => <li key={d[0]}>{L(d, lang)}</li>)}</ul></div>}
                    {v.tips.length > 0 && <div><h3>{t.tips}</h3><ul>{v.tips.map((d) => <li key={d[0]}>{L(d, lang)}</li>)}</ul></div>}
                  </div>
                  {k.hasVidhi && <p style={{ gridColumn: "1 / -1", margin: "8px 0 0" }}><Link className="btn small" href={`/${lang}/vidhi/${v.slug}`}>{t.fullVidhi} →</Link></p>}
                  {pathForFestival(v.slug).length > 0 && <p className="path-links" style={{ gridColumn: "1 / -1", margin: "8px 0 0" }}>{pathForFestival(v.slug).map((x) => <Link key={x.id} href={`/${lang}${pathHref(x)}`}>{x.title[lang]} →</Link>)}</p>}
                </div>
              ) : (
                <p className="mono muted" style={{ fontSize: 12, margin: "12px 0 0" }}>★ {t.lockedKit}{k.hasVidhi && <> · <Link href={`/${lang}/vidhi/${v.slug}`}>{t.fullVidhi} →</Link></>}</p>
              )}
            </section>
          );
        })}
      </div>
      <p className="mono muted" style={{ fontSize: 12 }}>{t.note}</p>
    </div>
  );
}
