/**
 * Festival kits: every dated festival on Bhakti-Stuti (the festival and Bengali vidhis, plus the kits in
 * festival-kits-extra.ts), with the days each one covers, and the occurrences that fall in a date range.
 */
import * as A from "astronomy-engine";
import { VIDHIS, sankranti } from "./vidhi";
import type { RawVidhi } from "./vidhi/types";
import { EXTRA_KITS } from "./festival-kits-extra";
import { festivalDate } from "./festival-dates";
import { cityById, localYMD } from "./panchang";
import { kitPuja } from "./utsav";

export type Kit = { v: RawVidhi; hasVidhi: boolean; span: [number, number] };

/** Days before / after the main date that belong to the festival. */
const SPAN: Record<string, [number, number]> = {
  "navratri-ghatasthapana": [0, 9], // Pratipada to Dashami
  "chaitra-navratri": [0, 8],
  "durga-puja": [0, 5], // Shashthi to Dashami
  chhath: [-2, 1], // Nahay-khay to the dawn arghya
  "holika-dahan": [0, 1], // Holi the next day
  "pitru-paksha-tarpan": [-14, 0], // the fortnight ending on Mahalaya
  "rath-yatra": [0, 8], // to Ulto Rath
};

const dated = (v: RawVidhi) => (v.when.kind === "tithi" && v.when.month >= 0) || (v.when.kind === "solar" && v.when.rashi != null);
const KIT_CATS = new Set(["festivals", "bengali", "ancestors"]);

export const KITS: Kit[] = [
  ...VIDHIS.filter((v) => KIT_CATS.has(v.cat) && dated(v)).map((v) => ({ v, hasVidhi: true, span: SPAN[v.slug] ?? ([0, 0] as [number, number]) })),
  ...EXTRA_KITS.map((v) => ({ v, hasVidhi: false, span: SPAN[v.slug] ?? ([0, 0] as [number, number]) })),
];
export const kitBySlug = (s: string) => KITS.find((k) => k.v.slug === s);

const DAY = 86400_000;
export const addDays = (d: string, n: number) => new Date(Date.parse(d + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);

/** Bengali new year: the day after the civil day (midnight rule) on which the sun enters sidereal Aries. */
function poilaBaishakh(cityId: string, from: string): string | null {
  const city = cityById(cityId);
  let t = new Date(Date.parse(from + "T00:00:00Z") - 2 * DAY);
  for (let i = 0; i < 2; i++) {
    const yrs = (t.getTime() - Date.UTC(2000, 0, 1)) / (365.2422 * DAY);
    const hit = A.SearchSunLongitude((23.853 + 0.013964 * yrs) % 360, t, 370);
    if (!hit) return null;
    const y = localYMD(hit.date, city.tz);
    const d = addDays(`${y.y}-${String(y.m).padStart(2, "0")}-${String(y.d).padStart(2, "0")}`, 1);
    if (d >= from) return d;
    t = new Date(hit.date.getTime() + 20 * DAY);
  }
  return null;
}

export type Occurrence = { slug: string; date: string; start: string; end: string; tithiStart?: string; tithiEnd?: string };

/** The next main date of a kit on or after `from`, with the tithi window when it is a tithi festival. */
function nextOcc(k: Kit, cityId: string, from: string): (Omit<Occurrence, "start" | "end" | "slug"> & { end?: string }) | null {
  const w = k.v.when;
  if (w.kind === "tithi") {
    const city = cityById(cityId);
    const own = kitPuja(k.v.slug, city, from);
    if (own) return { date: own.d, end: own.e, tithiStart: own.ts, tithiEnd: own.te };
    const list = Array.isArray(w.tithi) ? w.tithi : [w.tithi];
    const found = list.map((t) => festivalDate(t, w.month, w.kaal, city, from)).filter(Boolean) as NonNullable<ReturnType<typeof festivalDate>>[];
    found.sort((a, b) => a.date.localeCompare(b.date));
    return found[0] ?? null;
  }
  if (w.kind === "solar" && w.rashi != null) {
    const date = k.v.slug === "poila-baishakh" ? poilaBaishakh(cityId, from) : sankranti(w.rashi, cityById(cityId), from);
    return date ? { date } : null;
  }
  return null;
}

/** Every festival whose days overlap [from, to], sorted by first day. */
export function kitsInRange(cityId: string, from: string, to: string): Occurrence[] {
  const out: Occurrence[] = [];
  for (const k of KITS) {
    const [before, after] = k.span;
    let cursor = addDays(from, -after); // a festival that started before `from` but is still running
    for (let guard = 0; guard < 4; guard++) {
      const o = nextOcc(k, cityId, cursor);
      if (!o) break;
      const start = addDays(o.date, before), end = o.end ?? addDays(o.date, after);
      if (start > to) break;
      if (end >= from) out.push({ slug: k.v.slug, ...o, start, end });
      cursor = addDays(o.date, 1);
    }
  }
  return out.sort((a, b) => a.start.localeCompare(b.start) || a.date.localeCompare(b.date));
}

/** The occurrences of one festival overlapping [from, to] (same rules as kitsInRange, one kit only). */
export function kitOccurrences(slug: string, cityId: string, from: string, to: string): Occurrence[] {
  const k = kitBySlug(slug);
  if (!k) return [];
  const out: Occurrence[] = [];
  const [before, after] = k.span;
  let cursor = addDays(from, -after);
  for (let guard = 0; guard < 6; guard++) {
    const o = nextOcc(k, cityId, cursor);
    if (!o) break;
    const start = addDays(o.date, before), end = o.end ?? addDays(o.date, after);
    if (start > to) break;
    if (end >= from) out.push({ slug: k.v.slug, ...o, start, end });
    cursor = addDays(o.date, 1);
  }
  return out;
}
