/**
 * Minimal panchang engine: tithi at sunrise, Ekadashi dates and parana windows.
 * Uses astronomy-engine (MIT). Results are approximate and must be checked
 * against a trusted local panchang before publishing as final.
 */
import * as A from "astronomy-engine";

export type City = { id: string; name: string; lat: number; lon: number; tz: string };
export const CITIES: City[] = [
  { id: "kolkata", name: "Kolkata", lat: 22.5726, lon: 88.3639, tz: "Asia/Kolkata" },
  { id: "delhi", name: "New Delhi", lat: 28.6139, lon: 77.209, tz: "Asia/Kolkata" },
  { id: "mumbai", name: "Mumbai", lat: 19.076, lon: 72.8777, tz: "Asia/Kolkata" },
  { id: "bengaluru", name: "Bengaluru", lat: 12.9716, lon: 77.5946, tz: "Asia/Kolkata" },
  { id: "chennai", name: "Chennai", lat: 13.0827, lon: 80.2707, tz: "Asia/Kolkata" },
  { id: "hyderabad", name: "Hyderabad", lat: 17.385, lon: 78.4867, tz: "Asia/Kolkata" },
  { id: "varanasi", name: "Varanasi", lat: 25.3176, lon: 82.9739, tz: "Asia/Kolkata" },
  { id: "guwahati", name: "Guwahati", lat: 26.1445, lon: 91.7362, tz: "Asia/Kolkata" },
  { id: "dhaka", name: "Dhaka", lat: 23.8103, lon: 90.4125, tz: "Asia/Dhaka" },
  { id: "kathmandu", name: "Kathmandu", lat: 27.7172, lon: 85.324, tz: "Asia/Kathmandu" },
  { id: "london", name: "London", lat: 51.5072, lon: -0.1276, tz: "Europe/London" },
  { id: "toronto", name: "Toronto", lat: 43.6532, lon: -79.3832, tz: "America/Toronto" },
  { id: "calgary", name: "Calgary", lat: 51.0447, lon: -114.0719, tz: "America/Edmonton" },
  { id: "newyork", name: "New York", lat: 40.7128, lon: -74.006, tz: "America/New_York" },
];
export const cityById = (id?: string | null) => CITIES.find((c) => c.id === id) ?? CITIES[0];

export type Tradition = "smarta" | "vaishnava";

const DAY = 86400000;

/* ---------- time zone helpers (no external tz library) ---------- */
function tzOffsetMs(instant: Date, tz: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(instant);
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const asUTC = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUTC - Math.floor(instant.getTime() / 1000) * 1000;
}
/** UTC instant of local midnight for a calendar date in tz. */
export function localMidnight(y: number, m: number, d: number, tz: string): Date {
  let guess = Date.UTC(y, m - 1, d);
  for (let i = 0; i < 3; i++) guess = Date.UTC(y, m - 1, d) - tzOffsetMs(new Date(guess), tz);
  return new Date(guess);
}
export function localYMD(instant: Date, tz: string): { y: number; m: number; d: number } {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(instant).split("-");
  return { y: Number(p[0]), m: Number(p[1]), d: Number(p[2]) };
}
export const ymdKey = (o: { y: number; m: number; d: number }) => `${o.y}-${String(o.m).padStart(2, "0")}-${String(o.d).padStart(2, "0")}`;
export function addDays(o: { y: number; m: number; d: number }, n: number) {
  const t = new Date(Date.UTC(o.y, o.m - 1, o.d) + n * DAY);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

/* ---------- astronomy ---------- */
const elong = (t: Date) => A.MoonPhase(t); // 0..360, moon − sun
export const tithiAt = (t: Date) => Math.floor(elong(t) / 12) + 1; // 1..30
export function phaseTime(angle: number, after: Date, days = 40): Date | null {
  const r = A.SearchMoonPhase(((angle % 360) + 360) % 360, after, days);
  return r ? r.date : null;
}
function sunEvent(city: City, dir: 1 | -1, from: Date): Date | null {
  const obs = new A.Observer(city.lat, city.lon, 0);
  const r = A.SearchRiseSet(A.Body.Sun, obs, dir, from, 1);
  return r ? r.date : null;
}
export function sunriseOn(ymd: { y: number; m: number; d: number }, city: City): Date {
  const mid = localMidnight(ymd.y, ymd.m, ymd.d, city.tz);
  return sunEvent(city, 1, mid) ?? new Date(mid.getTime() + 6 * 3600000);
}
export function sunsetOn(ymd: { y: number; m: number; d: number }, city: City): Date {
  const mid = localMidnight(ymd.y, ymd.m, ymd.d, city.tz);
  return sunEvent(city, -1, mid) ?? new Date(mid.getTime() + 18 * 3600000);
}
/** Lahiri ayanamsa, linear approximation (good to a few arc-minutes this century). */
function ayanamsa(t: Date) {
  const years = (t.getTime() - Date.UTC(2000, 0, 1, 12)) / (365.25 * DAY);
  return 23.853 + 0.013969 * years;
}
const siderealRashi = (t: Date) => Math.floor((((A.SunPosition(t).elon - ayanamsa(t)) % 360) + 360) % 360 / 30);

/** Amanta lunar month containing instant t. index 0 = Chaitra. */
export function lunarMonth(t: Date): { index: number; adhika: boolean } {
  let nm = phaseTime(0, new Date(t.getTime() - 32 * DAY))!;
  for (;;) {
    const next = phaseTime(0, new Date(nm.getTime() + DAY))!;
    if (next > t) {
      const r1 = siderealRashi(nm), r2 = siderealRashi(next);
      return { index: (r1 + 1) % 12, adhika: r1 === r2 };
    }
    nm = next;
  }
}

export const MONTHS = {
  en: ["Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada", "Ashvin", "Kartika", "Margashirsha", "Pausha", "Magha", "Phalguna"],
  hi: ["चैत्र", "वैशाख", "ज्येष्ठ", "आषाढ़", "श्रावण", "भाद्रपद", "आश्विन", "कार्तिक", "मार्गशीर्ष", "पौष", "माघ", "फाल्गुन"],
  bn: ["চৈত্র", "বৈশাখ", "জ্যৈষ্ঠ", "আষাঢ়", "শ্রাবণ", "ভাদ্র", "আশ্বিন", "কার্তিক", "অগ্রহায়ণ", "পৌষ", "মাঘ", "ফাল্গুন"],
};
type N3 = { en: string; hi: string; bn: string };
const n3 = (en: string, hi: string, bn: string): N3 => ({ en, hi, bn });
const SHUKLA: N3[] = [
  n3("Kamada", "कामदा", "কামদা"), n3("Mohini", "मोहिनी", "মোহিনী"), n3("Nirjala", "निर्जला", "নির্জলা"), n3("Devshayani", "देवशयनी", "দেবশয়নী"),
  n3("Shravana Putrada", "श्रावण पुत्रदा", "শ্রাবণ পুত্রদা"), n3("Parivartini", "परिवर्तिनी", "পরিবর্তিনী"), n3("Papankusha", "पापांकुशा", "পাপাঙ্কুশা"),
  n3("Prabodhini (Devutthana)", "प्रबोधिनी (देवउठनी)", "প্রবোধিনী (উত্থান)"), n3("Mokshada", "मोक्षदा", "মোক্ষদা"), n3("Pausha Putrada", "पौष पुत्रदा", "পৌষ পুত্রদা"),
  n3("Jaya", "जया", "জয়া"), n3("Amalaki", "आमलकी", "আমলকী"),
];
const KRISHNA: N3[] = [
  n3("Varuthini", "वरूथिनी", "বরূথিনী"), n3("Apara", "अपरा", "অপরা"), n3("Yogini", "योगिनी", "যোগিনী"), n3("Kamika", "कामिका", "কামিকা"),
  n3("Aja", "अजा", "অজা"), n3("Indira", "इंदिरा", "ইন্দিরা"), n3("Rama", "रमा", "রমা"), n3("Utpanna", "उत्पन्ना", "উৎপন্না"),
  n3("Saphala", "सफला", "সফলা"), n3("Shattila", "षटतिला", "ষটতিলা"), n3("Vijaya", "विजया", "বিজয়া"), n3("Papmochani", "पापमोचनी", "পাপমোচনী"),
];
const ADHIKA = { shukla: n3("Padmini", "पद्मिनी", "পদ্মিনী"), krishna: n3("Parama", "परमा", "পরমা") };

export type DayInfo = { date: string; sunrise: string; tithi: number; paksha: "shukla" | "krishna"; flags: ("ekadashi" | "purnima" | "amavasya")[] };

/** Tithi at sunrise for each day of a Gregorian month. */
export function monthDays(year: number, month: number, city: City): DayInfo[] {
  const out: DayInfo[] = [];
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  for (let d = 1; d <= days; d++) {
    const ymd = { y: year, m: month, d };
    const sr = sunriseOn(ymd, city);
    const t = tithiAt(sr);
    const flags: DayInfo["flags"] = [];
    if (t === 11 || t === 26) flags.push("ekadashi");
    if (t === 15) flags.push("purnima");
    if (t === 30) flags.push("amavasya");
    out.push({ date: ymdKey(ymd), sunrise: sr.toISOString(), tithi: t, paksha: t <= 15 ? "shukla" : "krishna", flags });
  }
  return out;
}

export type Ekadashi = {
  date: string; // fasting date, local
  name: N3;
  paksha: "shukla" | "krishna";
  month: { index: number; adhika: boolean };
  tithiStart: string;
  tithiEnd: string;
  sunrise: string;
  parana: { date: string; start: string; end: string | null };
  note?: "vriddhi" | "kshaya" | "dashami-viddha" | "dvadashi-kshaya" | "mahadvadashi";
};

/** Ekadashis from a local date onwards. */
export function upcomingEkadashis(from: { y: number; m: number; d: number }, city: City, tradition: Tradition, count = 6): Ekadashi[] {
  const out: Ekadashi[] = [];
  // The fast can fall a day before or after the Ekadashi sunrise, so look from a few days earlier and keep what is on or after `from`.
  const since = ymdKey(from);
  let day = addDays(from, -3);
  let prevT = tithiAt(sunriseOn(addDays(day, -1), city));
  let guard = 0;
  while (out.length < count && guard++ < 400) {
    const sr = sunriseOn(day, city);
    const t = tithiAt(sr);
    const isE = t === 11 || t === 26;
    const wasE = prevT === 11 || prevT === 26;
    // Kshaya: Ekadashi touches no sunrise (10 today -> 12 tomorrow).
    const tomorrowT = tithiAt(sunriseOn(addDays(day, 1), city));
    const kshaya = (t === 10 && tomorrowT === 12) || (t === 25 && tomorrowT === 27);
    if ((isE && !wasE) || kshaya) {
      const base = t === 11 || t === 10 ? 11 : 26;
      const start = phaseTime((base - 1) * 12, new Date(sr.getTime() - 2 * DAY))!;
      const end = phaseTime(base * 12, start)!;
      let fast = day;
      let note: Ekadashi["note"];
      const nextIsE = tithiAt(sunriseOn(addDays(day, 1), city)) === base;
      if (kshaya) note = "kshaya";
      if (nextIsE) note = "vriddhi";
      if (tradition === "smarta" && !kshaya) {
        if (nextIsE) {
          // Ekadashi at two sunrises: if Dvadashi still prevails at the third sunrise, Smartas fast on the second day.
          if (tithiAt(sunriseOn(addDays(day, 2), city)) === base + 1) fast = addDays(day, 1);
        } else {
          // Dvadashi ends before the next sunrise (kshaya Dvadashi): fast a day earlier so parana falls within Dvadashi.
          const dvEndCheck = phaseTime((base + 1) * 12, end)!;
          if (dvEndCheck <= sunriseOn(addDays(day, 1), city)) { fast = addDays(day, -1); note = "dvadashi-kshaya"; }
        }
      }
      if (tradition === "vaishnava") {
        const arunodaya = new Date(sr.getTime() - 96 * 60000);
        const dashamiAtArunodaya = tithiAt(arunodaya) === base - 1;
        if (nextIsE || kshaya || dashamiAtArunodaya) {
          fast = addDays(day, 1);
          if (!note) note = "dashami-viddha";
        } else {
          // Mahadvadashi: Dvadashi at two sunrises (Vyanjuli), or the full/new moon day at two sunrises (Pakshavardhini): fast on Dvadashi.
          const tOn = (n: number) => tithiAt(sunriseOn(addDays(day, n), city));
          const moon = base + 4;
          if (tOn(1) === base + 1 && tOn(2) === base + 1) { fast = addDays(day, 1); note = "mahadvadashi"; }
          else if ([2, 3, 4, 5].some((n) => tOn(n) === moon && tOn(n + 1) === moon)) { fast = addDays(day, 1); note = "mahadvadashi"; }
        }
      }
      // Parana on the day after the fast, after sunrise and after Hari Vasara (first quarter of Dvadashi).
      const pDay = addDays(fast, 1);
      const pSunrise = sunriseOn(pDay, city);
      const dvEnd = phaseTime((base + 1) * 12, end)!;
      const hariVasaraEnd = new Date(end.getTime() + (dvEnd.getTime() - end.getTime()) / 4);
      let pStart = new Date(Math.max(pSunrise.getTime(), hariVasaraEnd.getTime()));
      const pratahEnd = new Date(pSunrise.getTime() + (sunsetOn(pDay, city).getTime() - pSunrise.getTime()) / 5);
      // Prefer the first fifth of the day (pratahkal); if Hari Vasara runs past it, allow until Dvadashi ends or sunset.
      let pEnd: Date | null = dvEnd < pratahEnd ? dvEnd : pratahEnd;
      if (dvEnd <= pSunrise) {
        // Dvadashi is already over by sunrise: break the fast in the morning.
        pEnd = pratahEnd;
      } else if (pEnd <= pStart) {
        // Hari Vasara runs past pratahkal: skip madhyahna and break the fast in aparahna
        // (the 4th fifth of the day), as Drik Panchang / Dharmasindhu do. Never after Dvadashi ends.
        const sunset = sunsetOn(pDay, city);
        const fifth = (sunset.getTime() - pSunrise.getTime()) / 5;
        const aparahnaStart = new Date(pSunrise.getTime() + 3 * fifth);
        const aparahnaEnd = new Date(pSunrise.getTime() + 4 * fifth);
        let s = pStart > aparahnaStart ? pStart : aparahnaStart;
        let e = dvEnd < aparahnaEnd ? dvEnd : aparahnaEnd;
        if (e <= s) { s = pStart; e = dvEnd < sunset ? dvEnd : sunset; } // Dvadashi ends before aparahna
        pStart = s;
        pEnd = e > s ? e : null;
      }
      const lm = lunarMonth(start);
      const paksha = base === 11 ? "shukla" : "krishna";
      const name = lm.adhika ? ADHIKA[paksha] : (paksha === "shukla" ? SHUKLA : KRISHNA)[lm.index];
      if (ymdKey(fast) >= since) out.push({
        date: ymdKey(fast), name, paksha, month: lm, tithiStart: start.toISOString(), tithiEnd: end.toISOString(), sunrise: sunriseOn(fast, city).toISOString(),
        parana: { date: ymdKey(pDay), start: pStart.toISOString(), end: pEnd ? pEnd.toISOString() : null }, note,
      });
      day = addDays(fast, 2);
      prevT = tithiAt(sunriseOn(addDays(day, -1), city));
      continue;
    }
    prevT = t;
    day = addDays(day, 1);
  }
  return out;
}

export function todayIn(city: City) {
  return localYMD(new Date(), city.tz);
}

export type MoonDay = { kind: "purnima" | "amavasya"; date: string; tithiStart: string; tithiEnd: string };

/** Next Purnimas and Amavasyas: the day whose sunrise falls in the tithi (or the day it starts, if it touches no sunrise). */
export function upcomingMoonDays(from: { y: number; m: number; d: number }, city: City, count = 6): MoonDay[] {
  const out: MoonDay[] = [];
  let day = from;
  let prevT = tithiAt(sunriseOn(addDays(day, -1), city));
  for (let guard = 0; out.length < count && guard < Math.max(400, count * 16); guard++) {
    const t = tithiAt(sunriseOn(day, city));
    const nextT = tithiAt(sunriseOn(addDays(day, 1), city));
    for (const target of [15, 30]) {
      const before = target - 1;
      const after = target === 30 ? 1 : 16;
      const hit = (t === target && prevT !== target) || (t === before && nextT === after);
      if (hit) {
        const start = phaseTime((target - 1) * 12, new Date(sunriseOn(day, city).getTime() - 2 * DAY))!;
        const end = phaseTime(target * 12, start)!;
        out.push({ kind: target === 15 ? "purnima" : "amavasya", date: ymdKey(day), tithiStart: start.toISOString(), tithiEnd: end.toISOString() });
      }
    }
    prevT = t;
    day = addDays(day, 1);
  }
  return out;
}

export function daysBetween(a: { y: number; m: number; d: number }, isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(a.y, a.m - 1, a.d)) / DAY);
}
