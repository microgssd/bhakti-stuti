import { supabaseAdmin } from "./supabase/server";
import { istDay } from "./member";
import { streak } from "./practice";
import type { JapaInit } from "@/components/practice/JapaCounter";
import type { Sankalp } from "./sankalp";

/** Japa numbers for one member: today, streak, lifetime, and the last 12 weeks. Three small queries. */
export async function japaInit(userId: string): Promise<JapaInit> {
  const db = supabaseAdmin();
  const day = istDay();
  const from = istDay(-120);
  const [{ data: days }, { data: totals }] = await Promise.all([
    db.from("japa_days").select("day, mantra, n").eq("user_id", userId).gte("day", from).limit(2000),
    db.from("japa_totals").select("mantra, n").eq("user_id", userId),
  ]);
  const today: Record<number, number> = {};
  const heat: Record<string, number> = {};
  for (const r of days ?? []) {
    heat[r.day] = (heat[r.day] ?? 0) + r.n;
    if (r.day === day) today[r.mantra] = r.n;
  }
  const lifetime: Record<number, number> = {};
  for (const r of totals ?? []) lifetime[r.mantra] = Number(r.n);
  const active = new Set(Object.entries(heat).filter(([, n]) => n > 0).map(([k]) => k));
  return { day, today, streak: streak(active, day), lifetime, heat };
}

export type Dashboard = Awaited<ReturnType<typeof dashboard>>;

/** Everything the "My practice" page shows, in parallel. */
export async function dashboard(userId: string) {
  const db = supabaseAdmin();
  const [japa, marks, notes, paths, prefs, family, threads, plan, sankalps, appSankalps] = await Promise.all([
    japaInit(userId),
    db.from("practice_marks").select("item, kind, at").eq("user_id", userId).order("at", { ascending: false }).limit(500),
    db.from("practice_notes").select("item, body, updated_at").eq("user_id", userId).order("updated_at", { ascending: false }).limit(50),
    db.from("practice_paths").select("path, started_on, done, completed_at, cert_id, cert_name").eq("user_id", userId),
    db.from("reminder_prefs").select("city, tradition, kinds, email_on, lang").eq("user_id", userId).maybeSingle(),
    db.from("family_dates").select("id, label, kind, greg_date, city, tithi, month_index, next_date").eq("user_id", userId).order("next_date", { ascending: true }),
    db.from("ai_threads").select("id, title, updated_at").eq("user_id", userId).order("updated_at", { ascending: false }).limit(20),
    db.from("sadhana_plans").select("inputs, plan, created_at").eq("user_id", userId).maybeSingle(),
    db.from("vrat_sankalps").select("id, vrat, target, start_on, city, tradition, wish, marks, status, completed_at, cert_id").eq("user_id", userId).neq("status", "stopped").order("created_at", { ascending: false }).limit(20),
    db.from("app_vrat_sankalps").select("id, vrat, target, start_on, city, tradition, wish, marks, status, completed_at, cert_id, created_at").eq("user_id", userId).neq("status", "stopped").order("created_at", { ascending: false }).limit(20),
  ]);
  return {
    japa,
    marks: marks.data ?? [],
    notes: notes.data ?? [],
    paths: (paths.data ?? []).map((r) => ({ ...r, done: String(r.done) })),
    prefs: prefs.data ?? null,
    family: family.data ?? [],
    threads: threads.data ?? [],
    plan: plan.data ?? null,
    // Website and app trackers together (the app ones are shared with the phone).
    sankalps: [...((sankalps.data ?? []) as unknown as Sankalp[]), ...((appSankalps.data ?? []) as unknown as Sankalp[])],
  };
}
