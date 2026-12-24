import type { Metadata } from "next";
import Timings from "@/components/timings/Timings";
import JsonLd from "@/components/seo/JsonLd";
import { CITIES, cityById, todayIn, upcomingEkadashis, ymdKey } from "@/lib/panchang";
import { timingsOf } from "@/lib/utsav";
import { dayText, ekName, MOON, pujaDays, pujaName, TX } from "@/lib/utsav-text";
import { isLang, num, type Lang } from "@/lib/i18n";
import { abs, pageMeta } from "@/lib/site";

export const revalidate = 21600;

/** The year on show: this one, until its last Ekadashi has passed. */
function yearNow() {
  const city = cityById("kolkata"), today = todayIn(city);
  return { city, today, year: Number(upcomingEkadashis(today, city, "smarta", 1)[0].date.slice(0, 4)) };
}

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const y = num(yearNow().year, lang);
  const c = {
    en: { title: `Ekadashi ${y} dates and puja timings: Durga Puja, Lakshmi, Kali, Chhath`, description: `All Ekadashis of ${y} with tithi start, end and parana time, and every Purnima and Amavasya. Mahalaya, Durga Puja, Sandhi Puja, Lakshmi Puja, Kali Puja and Chhath timings for your city.` },
    hi: { title: `एकादशी ${y} की तिथि और पूजा का समय: दुर्गा, लक्ष्मी, काली, छठ`, description: `${y} की सभी एकादशी की तिथि, आरंभ, समाप्ति और पारण का समय, और हर पूर्णिमा व अमावस्या। महालया, दुर्गा पूजा, लक्ष्मी पूजा, काली पूजा और छठ का समय, आपके शहर के लिए।` },
    bn: { title: `একাদশী ${y} ও পূজার সময়সূচি: দুর্গা, লক্ষ্মী, কালী, ছট`, description: `${y} সালের সব একাদশীর তিথি শুরু, শেষ ও পারণের সময়, আর প্রতি পূর্ণিমা ও অমাবস্যা। মহালয়া, দুর্গাপূজা, সন্ধিপূজা, লক্ষ্মীপূজা, কালীপূজা ও ছট পূজার সময়, আপনার শহরের জন্য।` },
  }[lang];
  return pageMeta(lang, "/timings", c);
}

export default async function TimingsPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const t = TX[lang];
  const { city, today, year } = yearNow();
  const first = timingsOf(year, city.id), key = ymdKey(today);
  const items = [
    ...first.ek.smarta.map((e) => ({ d: e.d, n: ekName(e, lang) })),
    ...first.pujas.flatMap((p) => pujaDays(p).map((x) => ({ d: x.d, n: pujaName(x.id, lang) }))),
    ...first.moon.map((m) => ({ d: m.d, n: MOON[m.k][lang] })),
  ].sort((a, b) => a.d.localeCompare(b.d));
  return (
    <div className="wrap">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: `${t.title} ${year}`, url: abs(`/${lang}/timings`), itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: `${x.n}, ${dayText(x.d, lang, { day: "numeric", month: "long", year: "numeric" })}` })) }} />
      <header className="page-top tm-title">
        <h1>{t.title}</h1>
        <p>{t.sub}</p>
      </header>
      <Timings lang={lang} cities={CITIES.map(({ id, name, tz }) => ({ id, name, tz }))} first={first} today={key} years={[today.y, today.y + 1, today.y + 2]} />
    </div>
  );
}
