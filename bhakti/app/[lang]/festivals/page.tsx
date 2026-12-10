import type { Metadata } from "next";
import Link from "next/link";
import { unstable_cache } from "next/cache";
import { isLang, type Lang } from "@/lib/i18n";
import { pt } from "@/lib/i18n-practice";
import { currentMember, istDay } from "@/lib/member";
import { supabaseAdmin } from "@/lib/supabase/server";
import { cityById, CITIES } from "@/lib/panchang";
import { festivalDate } from "@/lib/festival-dates";
import { FESTIVALS, KAAL_NAME } from "@/lib/festivals";
import { MemberLocked } from "@/components/practice/MemberLocked";

export const metadata: Metadata = { title: "Festival kits", description: "Upcoming Hindu festival dates for your city, with samagri lists and simple puja steps for members." };
export const dynamic = "force-dynamic";

/** Dates for one city, worked out once a day per city (not per visitor). */
const datesFor = unstable_cache(
  async (cityId: string, today: string) => {
    const city = cityById(cityId);
    return FESTIVALS.map((f) => ({ slug: f.slug, ...festivalDate(f.tithi, f.month, f.kaal, city, today) })).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  },
  ["festival-dates"],
  { revalidate: 86400 },
);

const T = {
  en: { city: "City", show: "Show", window: "Tithi", samagri: "Samagri", steps: "Puja steps", mantra: "Mantra", key: "Main time", note: "Dates are calculated for the city shown; please confirm with your local panchang or temple." },
  hi: { city: "शहर", show: "दिखाएँ", window: "तिथि", samagri: "पूजा सामग्री", steps: "पूजा विधि", mantra: "मंत्र", key: "मुख्य समय", note: "तिथियाँ दिखाए गए शहर के लिए गणना की गई हैं; कृपया स्थानीय पंचांग या मंदिर से पुष्टि करें।" },
  bn: { city: "শহর", show: "দেখান", window: "তিথি", samagri: "পূজার সামগ্রী", steps: "পূজাবিধি", mantra: "মন্ত্র", key: "মূল সময়", note: "তারিখগুলি দেখানো শহরের জন্য গণনা করা; স্থানীয় পঞ্জিকা বা মন্দিরে মিলিয়ে নিন।" },
};

export default async function FestivalsPage({ params, searchParams }: { params: { lang: string }; searchParams: { city?: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const p = pt(lang), t = T[lang];
  const m = await currentMember();
  let cityId = CITIES.some((c) => c.id === searchParams.city) ? searchParams.city! : null;
  if (!cityId && m) {
    const { data } = await supabaseAdmin().from("reminder_prefs").select("city").eq("user_id", m.user.id).maybeSingle();
    cityId = data?.city ?? null;
  }
  const city = cityById(cityId ?? "kolkata");
  const dates = await datesFor(city.id, istDay());
  const loc = lang === "en" ? "en-IN" : lang === "hi" ? "hi-IN" : "bn-IN";
  const day = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const time = (iso: string) => new Date(iso).toLocaleString(loc, { timeZone: city.tz, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  return (
    <div className="wrap" style={{ paddingBottom: 56 }}>
      <header className="page-top">
        <span className="label">★ {p.forMembers}{m && <> · <Link href={`/${lang}/practice`}>{p.myPractice}</Link></>}</span>
        <h1>{p.festivals}</h1>
        <p>{p.festivalsSub}</p>
      </header>
      <form method="get" className="admin-search" style={{ maxWidth: 420 }}>
        <select name="city" defaultValue={city.id} aria-label={t.city}>{CITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <button className="btn" type="submit">{t.show}</button>
      </form>
      {!m && <MemberLocked lang={lang} />}
      <div className="festivals">
        {dates.map((d) => {
          const f = FESTIVALS.find((x) => x.slug === d.slug)!;
          return (
            <section key={f.slug} className="festival" id={f.slug}>
              <header>
                <span className="label">{f.deity[lang]}</span>
                <h2>{f.name[lang]}</h2>
                <p className="fest-date"><b>{d.date ? day(d.date) : "—"}</b> · {city.name}</p>
                <p className="muted">{f.when[lang]}</p>
                {d.tithiStart && <p className="mono" style={{ fontSize: 13 }}>{t.window}: {time(d.tithiStart)} – {time(d.tithiEnd!)} · {t.key}: {KAAL_NAME[f.kaal][lang]}</p>}
                {f.note && <p className="notice" style={{ margin: "8px 0 0" }}>{f.note[lang]}</p>}
              </header>
              {m && (
                <div className="fest-kit members-only"><span className="mo-badge">★ {pt(lang).forMembers}</span>
                  <div><h3>{t.samagri}</h3><ul>{f.samagri[lang].map((s) => <li key={s}>{s}</li>)}</ul></div>
                  <div><h3>{t.steps}</h3><ol>{f.steps[lang].map((s) => <li key={s}>{s}</li>)}</ol>
                    <p><span className="label">{t.mantra}</span><br /><span className="sanskrit" lang="sa">{f.mantra}</span></p>
                    <p style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{f.links.map((l) => <Link key={l.href} className="btn small" href={`/${lang}${l.href}`}>{l.label[lang]} →</Link>)}</p>
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
      <p className="mono muted" style={{ fontSize: 12 }}>{t.note}</p>
    </div>
  );
}
