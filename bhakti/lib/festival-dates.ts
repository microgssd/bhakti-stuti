/**
 * Festival dates for a city: a tithi in a lunar month (amanta), on the day when that tithi is running at the
 * festival's key time (kaal). Approximate, for guidance; local custom and panchang decide.
 */
import * as A from "astronomy-engine";
import { localYMD, lunarMonth, type City } from "./panchang";

export type Kaal = "sunrise" | "pratah" | "madhyahna" | "pradosh" | "nishita";
type YMD = { y: number; m: number; d: number };
const DAY = 86400_000;
const add = (o: YMD, n: number): YMD => { const t = new Date(Date.UTC(o.y, o.m - 1, o.d) + n * DAY); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
const key = (o: YMD) => `${o.y}-${String(o.m).padStart(2, "0")}-${String(o.d).padStart(2, "0")}`;

function localMidnight(o: YMD, tz: string) {
  let g = Date.UTC(o.y, o.m - 1, o.d);
  for (let i = 0; i < 3; i++) {
    const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(g));
    const n = (t: string) => Number(p.find((x) => x.type === t)!.value);
    g = Date.UTC(o.y, o.m - 1, o.d) - (Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute")) - Math.floor(g / 60000) * 60000);
  }
  return new Date(g);
}
function sun(city: City, o: YMD, dir: 1 | -1) {
  const r = A.SearchRiseSet(A.Body.Sun, new A.Observer(city.lat, city.lon, 0), dir, localMidnight(o, city.tz), 1);
  return r ? r.date : new Date(localMidnight(o, city.tz).getTime() + (dir === 1 ? 6 : 18) * 3600_000);
}
/** The festival's key moment on a civil day. */
function kaalOn(o: YMD, city: City, k: Kaal) {
  const rise = sun(city, o, 1), set = sun(city, o, -1);
  if (k === "sunrise") return rise;
  if (k === "pratah") return new Date(rise.getTime() + (set.getTime() - rise.getTime()) / 3 - 60_000); // end of the first third of the day
  if (k === "madhyahna") return new Date(rise.getTime() + (set.getTime() - rise.getTime()) * 0.5);
  if (k === "pradosh") return new Date(set.getTime() + 48 * 60_000);
  const nextRise = sun(city, add(o, 1), 1);
  return new Date((set.getTime() + nextRise.getTime()) / 2); // nishita: middle of the night
}

export type FestivalDate = { date: string; tithiStart: string; tithiEnd: string };

/** Next occurrence on or after `from` (YYYY-MM-DD). */
/** monthIndex -1 = any month (monthly observances such as Pradosh or Sankashti). */
export function festivalDate(tithi: number, monthIndex: number, kaal: Kaal, city: City, from: string): FestivalDate | null {
  let t = new Date(Date.parse(from + "T00:00:00Z") - 3 * DAY);
  for (let guard = 0; guard < 16; guard++) {
    const s = A.SearchMoonPhase(((tithi - 1) * 12) % 360, t, 40);
    if (!s) return null;
    const start = s.date;
    const e = A.SearchMoonPhase((tithi * 12) % 360, start, 3);
    const end = e ? e.date : new Date(start.getTime() + DAY);
    const lm = lunarMonth(new Date((start.getTime() + end.getTime()) / 2));
    if (monthIndex < 0 || (lm.index === monthIndex && !lm.adhika)) {
      const first = localYMD(start, city.tz);
      let pick: YMD | null = null;
      for (let i = -1; i <= 2 && !pick; i++) {
        const d = add(first, i);
        const at = kaalOn(d, city, kaal);
        if (at >= start && at < end) pick = d;
      }
      // Tithi misses the key time on every day: take the day it is running at sunrise, else the day it starts.
      if (!pick) {
        for (let i = 0; i <= 1 && !pick; i++) { const d = add(first, i); const r = sun(city, d, 1); if (r >= start && r < end) pick = d; }
      }
      const date = key(pick ?? first);
      if (date >= from) return { date, tithiStart: start.toISOString(), tithiEnd: end.toISOString() };
    }
    t = new Date(end.getTime() + DAY);
  }
  return null;
}
