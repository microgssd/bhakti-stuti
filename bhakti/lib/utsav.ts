/**
 * Puja timings for a year and a city: the day of each puja, when its tithi begins and ends, and the time of its main rite.
 * Days follow Bengal's usual rules (as in the West Bengal government list and the drik panjikas): most pujas on the day whose
 * sunrise falls in the tithi, night pujas on the night that has the tithi at midnight, evening ones at dusk.
 * Calculated, for guidance. Surya Siddhanta panjikas can differ by some hours, and now and then by a day.
 */
import * as A from "astronomy-engine";
import { addDays, cityById, localYMD, lunarMonth, phaseTime, sunriseOn, sunsetOn, upcomingEkadashis, upcomingMoonDays, ymdKey, type City } from "./panchang";
import type { EkRow, MoonRow, Puja, PujaDay, Rite, Timings, When } from "./utsav-text";

type YMD = { y: number; m: number; d: number };
const DAY = 86400_000;

type Span = { s: Date; e: Date };
const iso = (d: Date) => d.toISOString();
const at = (o: YMD, city: City) => {
  const rise = sunriseOn(o, city).getTime(), set = sunsetOn(o, city).getTime(), next = sunriseOn(addDays(o, 1), city).getTime();
  const day = set - rise, night = next - set;
  return {
    rise, set, next,
    noon: rise + day / 2,
    part: (a: number, b: number) => ({ s: new Date(rise + day * a), e: new Date(rise + day * b) }),
    pradosh: { s: new Date(set), e: new Date(set + (night * 3) / 15) },
    nishita: { s: new Date(set + (night * 7) / 15), e: new Date(set + (night * 8) / 15) },
    dusk: set + 48 * 60_000,
    mid: set + night / 2,
  };
};
/** The shared part of two spans, when it is worth showing (ten minutes or more). */
const cut = (a: Span, b: Span): Span | null => {
  const s = Math.max(a.s.getTime(), b.s.getTime()), e = Math.min(a.e.getTime(), b.e.getTime());
  return e - s >= 600_000 ? { s: new Date(s), e: new Date(e) } : null;
};
type Key = "aft" | "rise" | "noon" | "dusk" | "mid" | "late" | "both";

/** The first day on which the tithi is running at the key moment; the next rule is tried when no day has it. */
function dayOf(w: Span, city: City, ...keys: Key[]): YMD {
  const first = localYMD(w.s, city.tz);
  for (const k of keys)
    for (let i = -1; i <= 2; i++) {
      const d = addDays(first, i), h = at(d, city);
      if (k === "both") { if (h.rise >= w.s.getTime() && h.dusk < w.e.getTime()) return d; continue; }
      const m = k === "late" ? h.rise + (h.set - h.rise) * 0.7 : k === "aft" ? h.rise + (h.set - h.rise) * 0.6 : h[k];
      if (m >= w.s.getTime() && m < w.e.getTime()) return d;
    }
  return first;
}

/** The instant the sun enters a sidereal sign (0 = Mesha) on or after `from`. */
function ingress(rashi: number, from: Date): Date | null {
  const yrs = (from.getTime() - Date.UTC(2000, 0, 1)) / (365.2422 * DAY);
  return A.SearchSunLongitude((rashi * 30 + 23.853 + 0.013964 * (yrs + 0.5)) % 360, from, 370)?.date ?? null;
}

const seen = new Map<string, Puja[]>();
/** The pujas of a year for a city, in date order. */
export function pujasOf(year: number, city: City): Puja[] {
  const k = `${year} ${city.id}`;
  let v = seen.get(k);
  if (!v) { v = workOut(year, city); if (seen.size > 80) seen.clear(); seen.set(k, v); }
  return v;
}

/** Festival pages whose days follow this file, so that every page of the site names the same day. */
const KIT_PUJA: Record<string, string> = { "durga-puja": "durga", "kojagari-lakshmi": "kojagari", vijayadashami: "dussehra", "bhai-phonta": "bhai" };
export function kitPuja(slug: string, city: City, from: string): Puja | null {
  const id = KIT_PUJA[slug];
  if (!id) return null;
  for (let y = Number(from.slice(0, 4)), i = 0; i < 3; i++) { const p = pujasOf(y + i, city).find((x) => x.id === id && x.d >= from); if (p) return p; }
  return null;
}

function workOut(year: number, city: City): Puja[] {
  const inYear = (d: YMD) => d.y === year;
  // The year's lunar months: each starts at a new moon. An extra (adhika) month has no festivals.
  let nm = phaseTime(0, new Date(Date.UTC(year, 0, 1) - 45 * DAY))!;
  const all: { i: number; nm: Date }[] = [];
  while (nm.getTime() < Date.UTC(year, 11, 31)) {
    const lm = lunarMonth(new Date(nm.getTime() + 5 * DAY));
    if (!lm.adhika) all.push({ i: lm.index, nm });
    nm = phaseTime(0, new Date(nm.getTime() + DAY))!;
  }
  const tithi = (month: number, t: number, ok: (w: Span) => YMD): { w: Span; d: YMD } | null => {
    for (const m of all) {
      if (m.i !== month) continue;
      const s = t === 1 ? m.nm : phaseTime((t - 1) * 12, m.nm)!;
      const w = { s, e: phaseTime(t * 12, new Date(s.getTime() + 3600_000))! };
      const d = ok(w);
      if (inYear(d)) return { w, d };
    }
    return null;
  };
  const out: Puja[] = [];
  const say = (r: Rite, s: Span | null): When[] => (s ? [[r, iso(s.s), iso(s.e)]] : []);
  const day = (id: string, t: number, x: { w: Span; d: YMD }, w: When[] = []): PujaDay => ({ id, d: ymdKey(x.d), t, ts: iso(x.w.s), te: iso(x.w.e), w });
  /** One tithi, one day, one main time. */
  const one = (id: string, month: number, t: number, keys: Key[], rite?: (h: ReturnType<typeof at>, w: Span) => When[]) => {
    const x = tithi(month, t, (w) => dayOf(w, city, ...keys));
    if (x) out.push(day(id, t, x, rite?.(at(x.d, city), x.w) ?? []));
    return x;
  };
  /** Many panjikas print the next day when the tithi is still running at its sunrise. */
  const alsoAtSunrise = (x: { w: Span; d: YMD } | null) => {
    if (!x) return;
    const n = addDays(x.d, 1), rise = at(n, city).rise;
    if (rise >= x.w.s.getTime() && rise < x.w.e.getTime()) out[out.length - 1].also = ymdKey(n);
  };
  const morning = (r: Rite) => (h: ReturnType<typeof at>, w: Span) => say(r, cut(w, h.part(0, 0.5)));

  const solar = (id: string, rashi: number, shift = 0) => {
    const t = ingress(rashi, new Date(Date.UTC(year, 0, 1)));
    if (!t) return;
    // After sunset the holy bath and puja are kept the next morning.
    let d = localYMD(t, city.tz);
    if (shift) d = addDays(d, shift);
    else if (t.getTime() > at(d, city).set) d = addDays(d, 1);
    out.push({ id, d: ymdKey(d), w: shift ? [] : [["sankranti", iso(t)]] });
  };
  solar("makar-sankranti", 9);
  solar("poila", 0, 1);
  solar("vishwakarma", 5);

  one("saraswati", 10, 5, ["rise"], morning("anjali"));
  one("shivratri", 10, 29, ["mid"], (h) => say("night", h.nishita));
  one("dol", 11, 15, ["rise"]);
  one("annapurna", 0, 8, ["rise"], morning("puja"));
  one("ram-navami", 0, 9, ["noon", "rise"], (h, w) => say("midday", cut(w, h.part(0.4, 0.6))));
  one("akshaya", 1, 3, ["rise"], morning("puja"));
  one("buddha", 1, 15, ["rise"]);
  one("phalaharini", 1, 30, ["mid", "dusk"], (h) => say("night", h.nishita));
  one("jamai", 2, 6, ["rise"], morning("puja"));
  one("guru-purnima", 3, 15, ["rise"]);
  one("rakhi", 4, 15, ["rise"]);
  alsoAtSunrise(one("janmashtami", 4, 23, ["mid", "rise"], (h) => say("night", h.nishita)));
  one("ganesh", 5, 4, ["noon", "rise"], (h, w) => say("midday", cut(w, h.part(0.4, 0.6))));
  alsoAtSunrise(one("mahalaya", 5, 30, ["noon", "rise"], (h, w) => say("tarpan", cut(w, h.part(7 / 15, 12 / 15)))));
  one("dussehra", 6, 10, ["late", "rise"], (h) => say("vijay", h.part(10 / 15, 11 / 15)));
  // Bengal keeps Kojagari on the evening with the full moon at dusk and at the day's sunrise; others on the night that has it at midnight.
  const koj = one("kojagari", 6, 15, ["both", "dusk", "mid", "rise"], (h, w) => say("evening", cut(w, h.pradosh)));
  if (koj) { const night = ymdKey(dayOf(koj.w, city, "mid", "dusk")); if (night !== ymdKey(koj.d)) out[out.length - 1].also = night; }
  one("dhanteras", 6, 28, ["dusk", "rise"], (h, w) => say("evening", cut(w, h.pradosh)));
  one("bhoot", 6, 29, ["dusk", "rise"], (h, w) => say("lamps", cut(w, h.pradosh)));
  one("kali", 6, 30, ["mid", "dusk"], (h) => say("night", h.nishita));
  one("diwali", 6, 30, ["dusk", "mid"], (h, w) => say("evening", cut(w, h.pradosh)));
  one("bhai", 7, 2, ["aft", "late", "rise"], (h, w) => say("phonta", cut(w, h.part(0.6, 0.8))));
  one("jagaddhatri", 7, 9, ["rise"], (h, w) => say("puja", cut(w, h.part(0, 1))));
  one("ras", 7, 15, ["rise"]);

  const rath = tithi(3, 2, (w) => dayOf(w, city, "rise"));
  if (rath) out.push({ ...day("rath", 2, rath), e: ymdKey(addDays(rath.d, 8)) });

  // Durga Puja: each day by the tithi at sunrise. Where Ashtami has two sunrises the anjali is on the first.
  const dp = (t: number) => tithi(6, t, (w) => dayOf(w, city, "rise"));
  const [d6, d7, d8, d9, d10] = [6, 7, 8, 9, 10].map(dp);
  if (d6 && d7 && d8 && d9 && d10) {
    d6.d = addDays(d7.d, -1); // Shashthi can hold two sunrises; the puja starts on the eve of Saptami.
    const h = (x: { d: YMD }) => at(x.d, city);
    const turn = d8.w.e.getTime(), sandhi = { s: new Date(turn - 24 * 60_000), e: new Date(turn + 24 * 60_000) };
    const eve = h(d6).pradosh;
    const days: PujaDay[] = [
      day("shashthi", 6, d6, say("bodhon", eve)),
      day("saptami", 7, d7, say("nabapatrika", cut(d7.w, h(d7).part(0, 0.2)))),
      day("ashtami", 8, d8, say("anjali", cut(d8.w, h(d8).part(0, 0.5)))),
      { id: "sandhi", d: ymdKey(localYMD(sandhi.s, city.tz)), w: say("sandhi", sandhi) },
      day("navami", 9, d9, say("anjali", cut(d9.w, h(d9).part(0, 0.5)))),
      day("dashami", 10, d10, say("visarjan", cut(d10.w, h(d10).part(0, 0.5)))),
    ];
    const elsewhere = out.find((x) => x.id === "dussehra")?.d;
    out.push({ id: "durga", d: days[0].d, e: ymdKey(d10.d), w: [], days, ...(elsewhere && elsewhere !== ymdKey(d10.d) ? { also: elsewhere } : {}) });
  }

  const ch = tithi(7, 6, (w) => dayOf(w, city, "dusk", "rise"));
  if (ch) {
    const on = (n: number) => { const d = addDays(ch.d, n); return { d, h: at(d, city) }; };
    const dawn = on(1), eve = on(0), kh = on(-1), nk = on(-2);
    out.push({
      ...day("chhath", 6, ch), d: ymdKey(nk.d), e: ymdKey(dawn.d),
      days: [
        { id: "nahay", d: ymdKey(nk.d), w: [] },
        { id: "kharna", d: ymdKey(kh.d), w: [["sunset", iso(new Date(kh.h.set))]] },
        { id: "sandhya", d: ymdKey(eve.d), w: [["arghyaEve", iso(new Date(eve.h.set))]] },
        { id: "usha", d: ymdKey(dawn.d), w: [["arghyaDawn", iso(new Date(dawn.h.rise))]] },
      ],
    });
  }
  return out.sort((a, b) => a.d.localeCompare(b.d) || (a.id < b.id ? -1 : 1));
}

export function timingsOf(year: number, cityId: string): Timings {
  const city = cityById(cityId);
  const list = (tr: "smarta" | "vaishnava") => upcomingEkadashis({ y: year, m: 1, d: 1 }, city, tr, 28).filter((e) => e.date.startsWith(String(year)))
    .map((e): EkRow => ({ d: e.date, name: e.name, paksha: e.paksha, tithiStart: e.tithiStart, tithiEnd: e.tithiEnd, ps: e.parana.start, pe: e.parana.end }));
  const moon = upcomingMoonDays({ y: year, m: 1, d: 1 }, city, 26).filter((m) => m.date.startsWith(String(year))).map((m): MoonRow => ({ k: m.kind, d: m.date, ts: m.tithiStart, te: m.tithiEnd }));
  return { year, city: city.id, ek: { smarta: list("smarta"), vaishnava: list("vaishnava") }, pujas: pujasOf(year, city), moon };
}
