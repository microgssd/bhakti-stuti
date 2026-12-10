/** Sankalp tracker engine: which dates belong to a sankalp, and where the member stands. Server-side. */
import * as A from "astronomy-engine";
import { cityById, lunarMonth, sunriseOn, upcomingEkadashis, type Tradition } from "./panchang";
import { VRATS, type VratSlug } from "./vrats";

export type Mark = "d" | "s"; // done | skipped
export type Marks = Record<string, Mark>;
export type Sankalp = {
  id: string; vrat: VratSlug; target: number; start_on: string; city: string; tradition: Tradition;
  marks: Marks; status: "active" | "completed" | "stopped"; wish: string | null; completed_at: string | null; cert_id: string | null;
};
export type Slot = { date: string; extra?: string };

const DAY = 86400_000;
const toDate = (s: string) => new Date(s + "T00:00:00Z");
const key = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (s: string, n: number) => key(new Date(toDate(s).getTime() + n * DAY));
const ymd = (s: string) => { const [y, m, d] = s.split("-").map(Number); return { y, m, d }; };
export const weekday = (s: string) => toDate(s).getUTCDay();

/**
 * The vrat dates of a sankalp from its start: enough to finish the target even with every skip so far,
 * plus a few ahead. Ekadashi and Sawan dates come from the panchang for the member's city.
 */
export function schedule(s: Pick<Sankalp, "vrat" | "target" | "start_on" | "city" | "tradition" | "marks">): Slot[] {
  const v = VRATS[s.vrat];
  const skips = Object.values(s.marks).filter((m) => m === "s").length;
  const need = Math.min(150, (s.target || 5) + skips + 3);
  const city = cityById(s.city);
  if (v.kind.type === "weekly") {
    const wd = v.kind.weekday;
    let first = s.start_on;
    while (weekday(first) !== wd) first = addDays(first, 1);
    return Array.from({ length: need }, (_, i) => ({ date: addDays(first, 7 * i) }));
  }
  if (v.kind.type === "ekadashi") {
    const fmt = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: city.tz, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    return upcomingEkadashis(ymd(s.start_on), city, s.tradition, need).map((e) => ({
      date: e.date,
      extra: `${e.name.en}|${e.name.hi}|${e.name.bn}|${fmt(e.parana.start)}${e.parana.end ? ` – ${fmt(e.parana.end)}` : ""}`,
    }));
  }
  return sawanMondays(s.start_on, s.city);
}

/** Mondays of the next purnimanta Shravan on or after `from`, for the city. */
export function sawanMondays(from: string, cityId: string): Slot[] {
  const city = cityById(cityId);
  let d = from;
  while (weekday(d) !== 1) d = addDays(d, 1);
  const out: Slot[] = [];
  for (let i = 0; i < 60; i++, d = addDays(d, 7)) {
    const sr = sunriseOn(ymd(d), city);
    const tithi = Math.floor(A.MoonPhase(sr) / 12) + 1;
    const lm = lunarMonth(sr);
    // Purnimanta Shravan = amanta Shravan's bright half + amanta Ashadha's dark half.
    const inShravan = !lm.adhika && ((tithi <= 15 && lm.index === 4) || (tithi > 15 && lm.index === 3));
    if (inShravan) out.push({ date: d });
    else if (out.length) break;
  }
  return out;
}

export type Progress = {
  done: number; skipped: number; target: number; slots: (Slot & { mark?: Mark; state: "done" | "skipped" | "missed" | "today" | "open" | "future" })[];
  next: Slot | null; completed: boolean; udyapan: string | null;
};

/** Where a sankalp stands today. `today` is the member's local date (YYYY-MM-DD). */
export function progress(s: Sankalp, today: string, slots = schedule(s)): Progress {
  const target = s.vrat === "sawan-somvar" ? slots.length : s.target;
  let done = 0, skipped = 0, counting = 0;
  let doneAt: string | null = null;
  const out: Progress["slots"] = [];
  for (const slot of slots) {
    if (counting >= target) break;
    const mark = s.marks[slot.date];
    const state: Progress["slots"][number]["state"] =
      mark === "d" ? "done" : mark === "s" ? "skipped" : slot.date === today ? "today" : slot.date < today ? (canMark(slot.date, today) ? "open" : "missed") : "future";
    if (mark === "d") { done++; if (done === target) doneAt = slot.date; }
    if (mark === "s") skipped++;
    // Cells that can still count towards the target: done, today, open (can mark), future.
    if (state === "done" || state === "today" || state === "open" || state === "future") counting++;
    out.push({ ...slot, mark, state });
  }
  const next = out.find((x) => !x.mark && x.date >= today) ?? null;
  const completed = done >= target;
  const udyapan = completed && doneAt ? (slots.find((x) => x.date > doneAt!)?.date ?? null) : null;
  return { done, skipped, target, slots: out, next, completed, udyapan };
}

/** A day can be marked on the day itself and up to 7 days later (for those who forget), never in advance. */
export const canMark = (date: string, today: string) => date <= today && date >= addDays(today, -7);

/** Local date for a city. */
export function todayFor(cityId: string) {
  const tz = cityById(cityId).tz;
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
