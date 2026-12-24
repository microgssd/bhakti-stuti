/**
 * Family dates by tithi: a birthday, anniversary or shraddha is remembered by the tithi and lunar month it fell on,
 * and comes round on a different Gregorian date each year. Approximate (sunrise rule); a local panchang decides.
 */
import * as A from "astronomy-engine";
import { localYMD, lunarMonth, sunriseOn, type City } from "./panchang";

const DAY = 86400_000;
type YMD = { y: number; m: number; d: number };
const parse = (s: string): YMD => { const [y, m, d] = s.split("-").map(Number); return { y, m, d }; };
const key = (o: YMD) => `${o.y}-${String(o.m).padStart(2, "0")}-${String(o.d).padStart(2, "0")}`;
const add = (o: YMD, n: number): YMD => { const t = new Date(Date.UTC(o.y, o.m - 1, o.d) + n * DAY); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
const tithiAt = (t: Date) => Math.floor(A.MoonPhase(t) / 12) + 1;

/** Tithi (1–30) prevailing at sunrise on that date in that city, and its amanta lunar month (0 = Chaitra). */
export function tithiOf(date: string, city: City) {
  const sr = sunriseOn(parse(date), city);
  const tithi = tithiAt(sr);
  const lm = lunarMonth(sr);
  return { tithi, monthIndex: lm.index, adhika: lm.adhika };
}

/**
 * Next date on or after `from` when `tithi` falls in lunar month `monthIndex` (adhika months skipped, as is usual).
 * The day is the one whose sunrise falls inside the tithi; if it touches no sunrise, the day it begins.
 */
export function nextTithiDate(tithi: number, monthIndex: number, city: City, from: string): string | null {
  let t = new Date(Date.parse(from + "T00:00:00Z") - 3 * DAY);
  for (let guard = 0; guard < 16; guard++) {
    const s = A.SearchMoonPhase(((tithi - 1) * 12) % 360, t, 40);
    if (!s) return null;
    const start = s.date;
    const e = A.SearchMoonPhase((tithi * 12) % 360, start, 3);
    const end = e ? e.date : new Date(start.getTime() + DAY);
    const lm = lunarMonth(new Date((start.getTime() + end.getTime()) / 2));
    if (lm.index === monthIndex && !lm.adhika) {
      let day = localYMD(start, city.tz);
      let found: YMD | null = null;
      for (let i = 0; i < 3; i++) {
        const sr = sunriseOn(day, city);
        if (sr >= start && sr < end) { found = day; break; }
        day = add(day, 1);
      }
      const date = key(found ?? localYMD(start, city.tz));
      if (date >= from) return date;
    }
    t = new Date(end.getTime() + DAY);
  }
  return null;
}

/** Shown to members as e.g. "Kartika Shukla Ekadashi". */
export const TITHI_NAMES = {
  en: ["Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima"],
  hi: ["प्रतिपदा", "द्वितीया", "तृतीया", "चतुर्थी", "पंचमी", "षष्ठी", "सप्तमी", "अष्टमी", "नवमी", "दशमी", "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी", "पूर्णिमा"],
  bn: ["প্রতিপদ", "দ্বিতীয়া", "তৃতীয়া", "চতুর্থী", "পঞ্চমী", "ষষ্ঠী", "সপ্তমী", "অষ্টমী", "নবমী", "দশমী", "একাদশী", "দ্বাদশী", "ত্রয়োদশী", "চতুর্দশী", "পূর্ণিমা"],
};
export const AMAVASYA = { en: "Amavasya", hi: "अमावस्या", bn: "অমাবস্যা" };
export const PAKSHA = { en: ["Shukla", "Krishna"], hi: ["शुक्ल", "कृष्ण"], bn: ["শুক্ল", "কৃষ্ণ"] };
