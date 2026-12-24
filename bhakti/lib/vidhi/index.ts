/** Vidhi catalogue: all vidhis, categories, step expansion and next date. */
import { kitPuja } from "../utsav";
import type { Lang } from "../i18n";
import { cityById, type City } from "../panchang";
import { festivalDate, type Kaal } from "../festival-dates";
import { upcomingEkadashis, localYMD, localMidnight } from "../panchang";
import * as A from "astronomy-engine";
import { FOUNDATIONS, WEEKLY } from "./data-a";
import { BENGALI } from "./data-b";
import { FESTIVALS_V } from "./data-c";
import { LIFE, ANCESTORS } from "./data-d";
import { COMMON } from "./common";
import { SAMAGRI } from "./samagri";
import { L, type Cat, type R3, type RawVidhi } from "./types";

export const VIDHIS: RawVidhi[] = [...FOUNDATIONS, ...WEEKLY, ...BENGALI, ...FESTIVALS_V, ...LIFE, ...ANCESTORS];
export const vidhiBySlug = (s: string) => VIDHIS.find((v) => v.slug === s);

export const CATS: { id: Cat; icon: string; name: R3; blurb: R3 }[] = [
  { id: "foundations", icon: "diya", name: ["Foundations", "मूल विधियाँ", "মূল নিয়ম"], blurb: ["Home mandir, daily puja, aarti, sankalp — the steps every puja uses.", "घर का मंदिर, नित्य पूजा, आरती, संकल्प — हर पूजा के मूल चरण।", "ঠাকুরের আসন, নিত্যপূজা, আরতি, সংকল্প — প্রতিটি পুজোর মূল ধাপ।"] },
  { id: "weekly", icon: "moon", name: ["Weekly & monthly", "साप्ताहिक और मासिक", "সাপ্তাহিক ও মাসিক"], blurb: ["Thursday Lakshmi, Satyanarayan, Monday abhishek, Ekadashi, Pradosh and more.", "गुरुवार लक्ष्मी, सत्यनारायण, सोमवार अभिषेक, एकादशी, प्रदोष आदि।", "বৃহস্পতিবারের লক্ষ্মী, সত্যনারায়ণ, সোমবারের অভিষেক, একাদশী, প্রদোষ ইত্যাদি।"] },
  { id: "bengali", icon: "shankh", name: ["Bengali pujas", "बंगाली पूजाएँ", "বাংলার পুজো"], blurb: ["Kojagari, Kali, Saraswati, Jamai Shashthi, Bhai Phonta, Itu, Annapurna, Vishwakarma.", "कोजागरी, काली, सरस्वती, जमाई षष्ठी, भाई फोंटा, इतु, अन्नपूर्णा, विश्वकर्मा।", "কোজাগরী, কালী, সরস্বতী, জামাইষষ্ঠী, ভাইফোঁটা, ইতু, অন্নপূর্ণা, বিশ্বকর্মা।"] },
  { id: "festivals", icon: "flame", name: ["Festivals", "पर्व", "পার্বণ"], blurb: ["Diwali, Navratri, Ganesh Chaturthi, Janmashtami, Shivratri, Chhath and more.", "दीवाली, नवरात्रि, गणेश चतुर्थी, जन्माष्टमी, शिवरात्रि, छठ आदि।", "দীপাবলি, নবরাত্রি, গণেশ চতুর্থী, জন্মাষ্টমী, শিবরাত্রি, ছট ইত্যাদি।"] },
  { id: "life", icon: "baby", name: ["Life events", "संस्कार और शुभ अवसर", "জীবনের অনুষ্ঠান"], blurb: ["Griha pravesh, naming, mukhe bhaat, hate khori, new vehicle, shop opening, upanayan, wedding.", "गृह प्रवेश, नामकरण, अन्नप्राशन, विद्यारंभ, नया वाहन, दुकान उद्घाटन, उपनयन, विवाह।", "গৃহপ্রবেশ, নামকরণ, মুখেভাত, হাতেখড়ি, নতুন গাড়ি, দোকান উদ্বোধন, উপনয়ন, বিবাহ।"] },
  { id: "ancestors", icon: "kusha", name: ["Ancestors", "पितृ कर्म", "পিতৃকর্ম"], blurb: ["Pitru Paksha tarpan and the annual shraddha.", "पितृ पक्ष तर्पण और वार्षिक श्राद्ध।", "পিতৃপক্ষের তর্পণ ও বাৎসরিক শ্রাদ্ধ।"] },
];

export const LEVEL: Record<1 | 2 | 3, R3> = {
  1: ["Simple — at home", "सरल — घर पर", "সহজ — বাড়িতে"],
  2: ["Needs some care", "थोड़ी तैयारी", "একটু প্রস্তুতি"],
  3: ["Elaborate — priest helps", "विस्तृत — पुरोहित सहायक", "বিস্তারিত — পুরোহিতের সাহায্য"],
};
export const REGION: Record<RawVidhi["region"], R3> = {
  bengal: ["Bengal", "बंगाल", "বাংলা"],
  pan: ["All India", "अखिल भारत", "সারা ভারত"],
  north: ["North India", "उत्तर भारत", "উত্তর ভারত"],
  east: ["East India", "पूर्वी भारत", "পূর্ব ভারত"],
};

export type Step = { title: string; body: string; mantra?: string };
export function stepsOf(v: RawVidhi, lang: Lang): Step[] {
  return v.steps.map((s) => {
    if (typeof s === "string") {
      const c = COMMON[s];
      return { title: c.t[lang], body: c.d[lang], mantra: c.mantra };
    }
    return { title: L(s.t, lang), body: L(s.d, lang), mantra: s.m };
  });
}
export function samagriOf(v: RawVidhi, lang: Lang) {
  return v.samagri.map((id) => ({ id, name: SAMAGRI[id][lang], icon: SAMAGRI[id].icon }));
}

const kaalOf = (v: RawVidhi): Kaal | null => (v.when.kind === "tithi" ? v.when.kaal : null);
export { kaalOf };

const WEEKDAY: R3[] = [["Sunday", "रविवार", "রবিবার"], ["Monday", "सोमवार", "সোমবার"], ["Tuesday", "मंगलवार", "মঙ্গলবার"], ["Wednesday", "बुधवार", "বুধবার"], ["Thursday", "गुरुवार", "বৃহস্পতিবার"], ["Friday", "शुक्रवार", "শুক্রবার"], ["Saturday", "शनिवार", "শনিবার"]];
export const weekdayName = (d: number, lang: Lang) => L(WEEKDAY[d], lang);

/** Next date (YYYY-MM-DD) for the vidhi in a city, or null when it has no calendar date. */
export function nextDate(v: RawVidhi, cityId: string | null | undefined, from: string): string | null {
  const city: City = cityById(cityId);
  const w = v.when;
  if (w.kind === "weekly") {
    const t = new Date(from + "T00:00:00Z");
    const add = (w.weekday - t.getUTCDay() + 7) % 7;
    return new Date(t.getTime() + add * 86400_000).toISOString().slice(0, 10);
  }
  if (w.kind === "ekadashi") {
    const [y, m, d] = from.split("-").map(Number);
    return upcomingEkadashis({ y, m, d }, city, "smarta", 1)[0]?.date ?? null;
  }
  if (w.kind === "tithi") {
    const own = kitPuja(v.slug, city, from);
    if (own) return own.d;
    const list = Array.isArray(w.tithi) ? w.tithi : [w.tithi];
    const found = list.map((t) => festivalDate(t, w.month, w.kaal, city, from)?.date).filter(Boolean) as string[];
    return found.sort()[0] ?? null;
  }
  if (w.kind === "solar" && w.rashi != null) return sankranti(w.rashi, city, from);
  return null;
}

/** Day the sun enters a sidereal sign (Lahiri), on or after `from`. After sunset, the observance moves to the next day. */
export function sankranti(rashi: number, city: City, from: string): string | null {
  let t = new Date(from + "T00:00:00Z");
  for (let i = 0; i < 2; i++) {
    const yrs = (t.getTime() - Date.UTC(2000, 0, 1)) / (365.2422 * 86400_000);
    const ayan = 23.853 + 0.013964 * yrs; // Lahiri, close enough for the day
    const hit = A.SearchSunLongitude((rashi * 30 + ayan) % 360, t, 370);
    if (!hit) return null;
    const at = hit.date;
    const day = localYMD(at, city.tz);
    const midnight = localMidnight(day.y, day.m, day.d, city.tz);
    const set = A.SearchRiseSet(A.Body.Sun, new A.Observer(city.lat, city.lon, 0), -1, midnight, 1);
    const useNext = Boolean(set && set.date < at); // entered after that day's sunset
    const d = new Date(Date.UTC(day.y, day.m - 1, day.d) + (useNext ? 86400_000 : 0)).toISOString().slice(0, 10);
    if (d >= from) return d;
    t = new Date(at.getTime() + 20 * 86400_000);
  }
  return null;
}

/** Dev check: ids and slugs all resolve. Returns problems. */
export function checkVidhis(iconNames: string[]) {
  const errs: string[] = [];
  const slugs = new Set<string>();
  for (const v of VIDHIS) {
    if (slugs.has(v.slug)) errs.push("dup " + v.slug);
    slugs.add(v.slug);
    for (const id of v.samagri) if (!SAMAGRI[id]) errs.push(`${v.slug}: samagri ${id}`);
    for (const s of v.steps) if (typeof s === "string" && !COMMON[s]) errs.push(`${v.slug}: step ${s}`);
    for (const k of [v.art.main, v.art.left, v.art.right]) if (!iconNames.includes(k)) errs.push(`${v.slug}: icon ${k}`);
    for (const id of v.samagri) if (SAMAGRI[id] && !iconNames.includes(SAMAGRI[id].icon)) errs.push(`samagri icon ${SAMAGRI[id].icon}`);
  }
  for (const v of VIDHIS) for (const r of v.related ?? []) if (!slugs.has(r) && !["solah-somvar", "vaibhav-lakshmi"].includes(r)) errs.push(`${v.slug}: related ${r}`);
  return errs;
}
