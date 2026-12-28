/**
 * Next dates of a vrat in a city. The regional and monthly rules are the same ones the mobile app uses
 * (its tool/vrat_dates.ts was written against this site's panchang), so app and site show the same days.
 * Server-only: it runs the astronomy engine.
 */
import * as A from "astronomy-engine";
import { cityById, localYMD, lunarMonth, sunriseOn, upcomingEkadashis, type City, type Tradition } from "./panchang";
import { festivalDate, type Kaal } from "./festival-dates";
import { kitOccurrences } from "./festival-kits";
import type { AnyVrat } from "./vrats-all";

export type VratOcc = { d: string; a?: string; b?: string };

const DAY = 86400_000;
type YMD = { y: number; m: number; d: number };
const parse = (s: string): YMD => { const [y, m, d] = s.split("-").map(Number); return { y, m, d }; };
const key = (o: YMD) => `${o.y}-${String(o.m).padStart(2, "0")}-${String(o.d).padStart(2, "0")}`;
const addDays = (s: string, n: number) => new Date(Date.parse(s + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
const weekday = (s: string) => new Date(s + "T00:00:00Z").getUTCDay(); // 0 = Sunday
const days = (from: string, to: string) => { const out: string[] = []; for (let d = from; d <= to; d = addDays(d, 1)) out.push(d); return out; };
const one = (xs: string[]): VratOcc[] => xs.map((d) => ({ d }));

function tithiDates(tithi: number, month: number, kaal: Kaal, city: City, from: string, to: string): string[] {
  const out: string[] = [];
  let cur = from;
  for (let guard = 0; guard < 200; guard++) {
    const f = festivalDate(tithi, month, kaal, city, cur);
    if (!f || f.date > to) break;
    if (!out.includes(f.date)) out.push(f.date);
    cur = addDays(f.date, month < 0 ? 5 : 40);
  }
  return out;
}

function sunRashi(t: Date) {
  const yrs = (t.getTime() - Date.UTC(2000, 0, 1)) / (365.2422 * DAY);
  const ayan = 23.853 + 0.013964 * yrs;
  return Math.floor((((A.SunPosition(t).elon - ayan) % 360) + 360) % 360 / 30);
}

function weekdaysInSolarMonth(wd: number, rashi: number, city: City, from: string, to: string): string[] {
  return days(from, to).filter((d) => weekday(d) === wd && sunRashi(sunriseOn(parse(d), city)) === rashi);
}

function weekdaysInLunarMonth(wd: number, month: number, amanta: boolean, city: City, from: string, to: string): string[] {
  return days(from, to).filter((d) => {
    if (weekday(d) !== wd) return false;
    const sr = sunriseOn(parse(d), city);
    const lm = lunarMonth(sr);
    if (lm.adhika) return false;
    if (amanta) return lm.index === month;
    const tithi = Math.floor(A.MoonPhase(sr) / 12) + 1;
    return (tithi <= 15 && lm.index === month) || (tithi > 15 && lm.index === (month + 11) % 12);
  });
}

function sankashti(city: City, from: string, to: string): string[] {
  const out: string[] = [];
  const obs = new A.Observer(city.lat, city.lon, 0);
  let t = new Date(Date.parse(from + "T00:00:00Z") - 3 * DAY);
  for (let guard = 0; guard < 30; guard++) {
    const s = A.SearchMoonPhase(18 * 12, t, 40);
    if (!s) break;
    const start = s.date;
    const end = A.SearchMoonPhase(19 * 12, start, 3)?.date ?? new Date(start.getTime() + DAY);
    const first = localYMD(start, city.tz);
    let pick: string | null = null;
    for (let i = -1; i <= 2 && !pick; i++) {
      const d = key(localYMD(new Date(Date.UTC(first.y, first.m - 1, first.d) + i * DAY + 12 * 3600_000), "UTC"));
      const sr = sunriseOn(parse(d), city);
      const mr = A.SearchRiseSet(A.Body.Moon, obs, 1, sr, 1.2)?.date;
      if (mr && mr >= start && mr < end && key(localYMD(mr, city.tz)) <= addDays(d, 1)) pick = d;
    }
    for (let i = 0; i <= 2 && !pick; i++) {
      const d = key(localYMD(new Date(Date.UTC(first.y, first.m - 1, first.d) + i * DAY + 12 * 3600_000), "UTC"));
      const sr = sunriseOn(parse(d), city);
      if (sr >= start && sr < end) pick = d;
    }
    if (!pick) pick = key(localYMD(start, city.tz));
    if (pick > to) break;
    if (pick >= from && !out.includes(pick)) out.push(pick);
    t = new Date(end.getTime() + DAY);
  }
  return out;
}

function meenaSankramanam(city: City, from: string, to: string): string[] {
  const out: string[] = [];
  let t = new Date(Date.parse(from + "T00:00:00Z"));
  for (let i = 0; i < 4; i++) {
    const yrs = (t.getTime() - Date.UTC(2000, 0, 1)) / (365.2422 * DAY);
    const hit = A.SearchSunLongitude((330 + 23.853 + 0.013964 * yrs) % 360, t, 370);
    if (!hit) break;
    const d = key(localYMD(hit.date, city.tz));
    if (d > to) break;
    if (d >= from) out.push(d);
    t = new Date(hit.date.getTime() + 20 * DAY);
  }
  return out;
}

const AMANTA = new Set(["mumbai", "bengaluru", "chennai", "hyderabad"]);

/** All occurrences of one vrat whose days overlap [from, to]. */
function occurrences(v: AnyVrat, city: City, from: string, to: string, tradition: Tradition): VratOcc[] {
  const inRange = (o: VratOcc) => (o.b ?? o.d) >= from && (o.a ?? o.d) <= to;
  const kit = (s: string) => kitOccurrences(s, city.id, addDays(from, -30), addDays(to, 60));
  const k = v.kind;
  if (k.type === "weekly") return one(days(from, to).filter((d) => weekday(d) === k.weekday));
  if (k.type === "ekadashi") return upcomingEkadashis(parse(from), city, tradition, 30).filter((e) => e.date <= to).map((e) => ({ d: e.date }));
  if (k.type === "sawan") return one(weekdaysInLunarMonth(1, 4, AMANTA.has(city.id), city, from, to));
  if (k.type === "pradosh") return one([...tithiDates(13, -1, "pradosh", city, from, to), ...tithiDates(28, -1, "pradosh", city, from, to)].sort());
  if (k.type === "sankashti") return one(sankashti(city, from, to));
  if (k.type === "purnima") return one(tithiDates(15, -1, "pradosh", city, from, to));

  switch (v.slug) {
    case "neel-shashthi": return kit("poila-baishakh").map((o) => ({ d: addDays(o.date, -2) })).filter(inRange);
    case "shitala-shashthi": return kit("saraswati").map((o) => ({ d: addDays(o.date, 1) })).filter(inRange);
    case "arandhan": return kit("vishwakarma").map((o) => ({ d: o.date, a: addDays(o.date, -1), b: o.date })).filter(inRange);
    case "ashokashtami": return one(tithiDates(8, 0, "sunrise", city, from, to));
    case "bipattarini":
      return kit("rath-yatra").flatMap((o) => days(o.start, o.end).filter((d) => weekday(d) === 2 || weekday(d) === 6)).filter((d) => d >= from && d <= to).map((d) => ({ d }));
    case "jai-mangalbar": return one(weekdaysInSolarMonth(2, 1, city, from, to));
    case "manabasa-gurubar": return one(weekdaysInLunarMonth(4, 8, false, city, from, to));
    case "khudurukuni-osha": return one(weekdaysInLunarMonth(0, 5, false, city, from, to));
    case "jitiya": return tithiDates(23, 5, "madhyahna", city, from, to).map((d) => ({ d, a: addDays(d, -1), b: addDays(d, 1) }));
    case "mahalakshmi-vrat":
      return tithiDates(8, 5, "sunrise", city, addDays(from, -20), to).map((s) => {
        const end = tithiDates(23, 5, "sunrise", city, s, addDays(s, 20))[0] ?? addDays(s, 15);
        return { d: end, a: s, b: end };
      }).filter(inRange);
    case "hariyali-teej": return one(tithiDates(3, 4, "sunrise", city, from, to));
    case "kajari-teej": return one(tithiDates(18, 4, "sunrise", city, from, to));
    case "gangaur": {
      const holi = kit("holika-dahan").map((o) => addDays(o.date, 1));
      return tithiDates(3, 0, "sunrise", city, addDays(from, -20), to).map((d) => {
        const start = holi.filter((h) => h <= d && h >= addDays(d, -25)).pop() ?? addDays(d, -17);
        return { d, a: start, b: d };
      }).filter(inRange);
    }
    case "rishi-panchami": return one(tithiDates(5, 5, "madhyahna", city, from, to));
    case "anant-chaturdashi": return one(tithiDates(14, 5, "sunrise", city, from, to));
    case "varalakshmi":
      return tithiDates(15, 4, "sunrise", city, from, addDays(to, 7)).map((p) => {
        let d = addDays(p, -1);
        while (weekday(d) !== 5) d = addDays(d, -1);
        return { d };
      }).filter(inRange);
    case "mangala-gauri": return one(weekdaysInLunarMonth(2, 4, AMANTA.has(city.id), city, from, to));
    case "vat-purnima": return one(tithiDates(15, 2, "sunrise", city, from, to));
    case "karadaiyan-nombu": return one(meenaSankramanam(city, from, to));
    case "skanda-shashti": return tithiDates(6, 7, "sunrise", city, addDays(from, -10), to).map((d) => ({ d, a: addDays(d, -5), b: d })).filter(inRange);
    case "kedara-gauri": return kit("diwali-lakshmi-ganesh").map((o) => ({ d: o.date, a: addDays(o.date, -20), b: o.date })).filter(inRange);
  }
  return [];
}

/** The next `take` occurrences from `today` (a running one counts), looking up to ~14 months ahead. */
export function nextVratDates(v: AnyVrat, cityId: string, today: string, take = 4, tradition: Tradition = "smarta"): VratOcc[] {
  const city = cityById(cityId);
  // Weekly ones only need a few weeks; everything else a year and a bit (yearly vrats).
  const span = v.kind.type === "weekly" ? 7 * take + 7 : v.kind.type === "ekadashi" || v.kind.type === "pradosh" || v.kind.type === "sankashti" || v.kind.type === "purnima" ? 150 : 800;
  return occurrences(v, city, today, addDays(today, span), tradition)
    .filter((o) => (o.b ?? o.d) >= today)
    .sort((x, y) => (x.a ?? x.d).localeCompare(y.a ?? y.d))
    .slice(0, take);
}

/** The first `count` vrat days on or after `from` (for sankalp trackers: Pradosh, Sankashti, Purnima). */
export function vratDatesFrom(v: AnyVrat, cityId: string, from: string, count: number): string[] {
  const city = cityById(cityId);
  const perMonth = v.kind.type === "pradosh" ? 2 : 1;
  const span = Math.ceil(count / perMonth) * 31 + 31;
  return occurrences(v, city, from, addDays(from, span), "smarta").map((o) => o.d).filter((d) => d >= from).sort().slice(0, count);
}
