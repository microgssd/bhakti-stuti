import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { env } from "@/lib/llm";
import { istDay } from "@/lib/member";
import { cityById, localYMD, upcomingEkadashis, upcomingMoonDays, MONTHS, type Tradition } from "@/lib/panchang";
import { nextTithiDate, TITHI_NAMES, AMAVASYA, PAKSHA } from "@/lib/tithi-dates";
import { sendReminder, type MailItem } from "@/lib/reminder-mail";
import { isVrat, VRATS } from "@/lib/vrats";
import { anyVrat } from "@/lib/vrats-all";
import { vratDatesFrom } from "@/lib/vrat-dates";
import { isAppVrat } from "@/lib/sankalp";
import { sawanMondays, weekday } from "@/lib/sankalp";
import type { Lang } from "@/lib/i18n";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

/** Free Brevo plans allow 300 emails a day; stay under it (the PDF receipts need some too). */
const DAILY_CAP = Number(process.env.REMINDER_DAILY_CAP || 250);

type Ev = { ekadashi?: { name: Record<Lang, string>; parana: string }; purnima?: boolean; amavasya?: boolean };

const L = {
  ekadashi: { en: "Ekadashi", hi: "एकादशी", bn: "একাদশী" },
  purnima: { en: "Purnima", hi: "पूर्णिमा", bn: "পূর্ণিমা" },
  amavasya: { en: "Amavasya", hi: "अमावस्या", bn: "অমাবস্যা" },
  parana: { en: "Parana (breaking the fast)", hi: "पारण", bn: "পারণ" },
  japa: { en: "Today's japa", hi: "आज का जप", bn: "আজকের জপ" },
  japaKeep: { en: "You haven't done japa today yet — keep your {n}-day streak going. One mala takes about 10 minutes.", hi: "आज अभी जप नहीं हुआ — अपनी {n} दिन की लय बनाए रखें। एक माला में लगभग १० मिनट लगते हैं।", bn: "আজ এখনও জপ হয়নি — আপনার {n} দিনের ধারা বজায় রাখুন। এক মালায় প্রায় ১০ মিনিট লাগে।" },
  japaStart: { en: "You haven't done japa today yet. One mala of 108 takes about 10 minutes.", hi: "आज अभी जप नहीं हुआ। १०८ की एक माला में लगभग १० मिनट लगते हैं।", bn: "আজ এখনও জপ হয়নি। ১০৮-এর এক মালায় প্রায় ১০ মিনিট লাগে।" },
  kinds: {
    birthday: { en: "Birthday (by tithi)", hi: "जन्मदिन (तिथि अनुसार)", bn: "জন্মদিন (তিথি অনুযায়ী)" },
    anniversary: { en: "Anniversary (by tithi)", hi: "वर्षगाँठ (तिथि अनुसार)", bn: "বার্ষিকী (তিথি অনুযায়ী)" },
    shraddha: { en: "Shraddha tithi", hi: "श्राद्ध तिथि", bn: "শ্রাদ্ধ তিথি" },
    other: { en: "By tithi", hi: "तिथि अनुसार", bn: "তিথি অনুযায়ী" },
  } as Record<string, Record<Lang, string>>,
};

const tithiLabel = (tithi: number, month: number, lang: Lang) => {
  const paksha = tithi <= 15 ? 0 : 1;
  const n = tithi === 30 ? AMAVASYA[lang] : TITHI_NAMES[lang][(tithi - 1) % 15];
  return `${MONTHS[lang][month]} ${PAKSHA[lang][paksha]} ${n}`;
};

/**
 * Runs once a day (Vercel Cron, evening India time). For every member who turned reminders on,
 * emails tomorrow's vrat days for their city, any family tithi dates and (if chosen) a nudge when no japa
 * was done today — at most one email per member per day.
 */
export async function GET(req: NextRequest) {
  const cronSecret = env("CRON_SECRET");
  if (!cronSecret || req.headers.get("authorization") !== `Bearer ${cronSecret}`) return new Response("Not found", { status: 404 });
  const db = supabaseAdmin();
  const today = istDay();
  const nowIso = new Date().toISOString();

  // 1. Keep family dates rolling forward (a few hundred a day is plenty; each is computed once a year).
  const { data: stale } = await db.from("family_dates").select("id, tithi, month_index, city").or(`next_date.is.null,next_date.lt.${today}`).limit(300);
  for (const r of stale ?? []) {
    const next = nextTithiDate(r.tithi, r.month_index, cityById(r.city), today);
    await db.from("family_dates").update({ next_date: next }).eq("id", r.id);
  }

  // 2. Members with email reminders on.
  const { data: prefs } = await db.from("reminder_prefs").select("user_id, city, tradition, kinds, lang, last_sent").eq("email_on", true).limit(5000);
  const ids = (prefs ?? []).filter((p) => p.last_sent !== today).map((p) => p.user_id);
  if (!ids.length) return Response.json({ ok: true, sent: 0, rolled: stale?.length ?? 0 });
  const members = new Map<string, { email: string; name: string | null }>();
  for (let i = 0; i < ids.length; i += 500) {
    const { data } = await db.from("profiles").select("id, email, name").in("id", ids.slice(i, i + 500)).gt("member_until", nowIso);
    for (const p of data ?? []) if (p.email) members.set(p.id, { email: p.email, name: p.name });
  }
  const { data: fam } = await db.from("family_dates").select("id, user_id, label, kind, tithi, month_index, next_date, last_notified")
    .in("user_id", [...members.keys()].slice(0, 2000)).gte("next_date", today).lte("next_date", istDay(2));

  // Active sankalps of these members (one query).
  const memberIds = [...members.keys()].slice(0, 2000);
  const [{ data: webVows }, { data: appVows }] = await Promise.all([
    db.from("vrat_sankalps").select("user_id, vrat, start_on, city, tradition, status").in("user_id", memberIds).eq("status", "active"),
    db.from("app_vrat_sankalps").select("user_id, vrat, start_on, city, tradition, status").in("user_id", memberIds).eq("status", "active"),
  ]);
  const vows = [...(webVows ?? []), ...(appVows ?? [])];
  // Members who asked for the daily japa nudge: who has already done japa today (India day)?
  const japaIds = (prefs ?? []).filter((p) => members.has(p.user_id) && (p.kinds ?? []).includes("japa")).map((p) => p.user_id);
  const japaDone = new Set<string>();
  const japaStreak = new Map<string, number>();
  for (let i = 0; i < japaIds.length; i += 500) {
    const { data } = await db.from("japa_days").select("user_id, day, n").in("user_id", japaIds.slice(i, i + 500)).gte("day", istDay(-60)).gt("n", 0);
    const days = new Map<string, Set<string>>();
    for (const r of data ?? []) {
      if (r.day === today) japaDone.add(r.user_id);
      if (!days.has(r.user_id)) days.set(r.user_id, new Set());
      days.get(r.user_id)!.add(r.day);
    }
    for (const [u, set] of days) {
      let n = 0, d = istDay(-1);
      while (set.has(d)) { n++; d = new Date(Date.parse(d + "T00:00:00Z") - 86400_000).toISOString().slice(0, 10); }
      japaStreak.set(u, n);
    }
  }
  const sawanCache = new Map<string, Set<string>>();
  const sawanSet = (cityId: string, from: string) => {
    if (!sawanCache.has(cityId)) sawanCache.set(cityId, new Set(sawanMondays(from, cityId).map((x) => x.date)));
    return sawanCache.get(cityId)!;
  };

  // 3. Tomorrow's events, worked out once per city + tradition.
  const evCache = new Map<string, { date: string; ev: Ev }>();
  const eventsFor = (cityId: string, tradition: Tradition) => {
    const k = `${cityId}|${tradition}`;
    if (evCache.has(k)) return evCache.get(k)!;
    const city = cityById(cityId);
    const tomorrow = localYMD(new Date(Date.now() + 86400_000), city.tz);
    const date = `${tomorrow.y}-${String(tomorrow.m).padStart(2, "0")}-${String(tomorrow.d).padStart(2, "0")}`;
    const ev: Ev = {};
    const e = upcomingEkadashis(tomorrow, city, tradition, 1)[0];
    if (e?.date === date) {
      const fmt = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: city.tz, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
      ev.ekadashi = { name: e.name, parana: `${fmt(e.parana.start)}${e.parana.end ? ` – ${fmt(e.parana.end)}` : ""}` };
    }
    for (const m of upcomingMoonDays(tomorrow, city, 2)) if (m.date === date) ev[m.kind] = true;
    const out = { date, ev };
    evCache.set(k, out);
    return out;
  };

  // 4. Build and send, within the daily cap, a few at a time.
  const jobs: { userId: string; run: () => Promise<void>; famIds: string[] }[] = [];
  for (const p of prefs ?? []) {
    const m = members.get(p.user_id);
    if (!m || p.last_sent === today) continue;
    const lang = (["en", "hi", "bn"].includes(p.lang) ? p.lang : "en") as Lang;
    const { date, ev } = eventsFor(p.city, p.tradition === "vaishnava" ? "vaishnava" : "smarta");
    const kinds = new Set<string>(p.kinds ?? []);
    const items: MailItem[] = [];
    if (kinds.has("ekadashi") && ev.ekadashi) items.push({ title: `${ev.ekadashi.name[lang]} ${L.ekadashi[lang]}`, detail: `${L.parana[lang]}: ${ev.ekadashi.parana}` });
    if (kinds.has("purnima") && ev.purnima) items.push({ title: L.purnima[lang] });
    if (kinds.has("amavasya") && ev.amavasya) items.push({ title: L.amavasya[lang] });
    const famIds: string[] = [];
    if (kinds.has("family")) {
      for (const f of fam ?? []) {
        if (f.user_id !== p.user_id || f.next_date !== date || f.last_notified === f.next_date) continue;
        items.push({ title: f.label, detail: `${L.kinds[f.kind]?.[lang] ?? ""} · ${tithiLabel(f.tithi, f.month_index, lang)}` });
        famIds.push(f.id);
      }
    }
    if (kinds.has("sankalp")) {
      for (const sk of vows ?? []) {
        if (sk.user_id !== p.user_id) continue;
        if (isAppVrat(sk.vrat)) {
          // Trackers that came with the app (Lokkhi Brata, Pradosh, Sankashti, Purnima, Shanivar, Ravivar).
          const av = anyVrat(sk.vrat)!;
          const day = eventsFor(sk.city, "smarta");
          const due = day.date >= sk.start_on && (av.kind.type === "weekly"
            ? weekday(day.date) === av.kind.weekday
            : vratDatesFrom(av, sk.city, day.date, 1)[0] === day.date);
          if (due) items.push({ title: av.name[lang], detail: av.day[lang] });
          continue;
        }
        if (!isVrat(sk.vrat)) continue;
        if (sk.vrat === "ekadashi" && kinds.has("ekadashi")) continue; // already in the email
        const v = VRATS[sk.vrat];
        const day = eventsFor(sk.city, sk.tradition === "vaishnava" ? "vaishnava" : "smarta");
        const due = day.date >= sk.start_on && (
          v.kind.type === "weekly" ? weekday(day.date) === v.kind.weekday
          : v.kind.type === "ekadashi" ? Boolean(day.ev.ekadashi)
          : sawanSet(sk.city, today).has(day.date));
        if (due) items.push({ title: v.name[lang], detail: v.day[lang] });
      }
    }
    const todayItems: MailItem[] = [];
    if (kinds.has("japa") && !japaDone.has(p.user_id)) {
      const n = japaStreak.get(p.user_id) ?? 0;
      todayItems.push({ title: L.japa[lang], detail: n > 0 ? L.japaKeep[lang].replace("{n}", String(n)) : L.japaStart[lang] });
    }
    if (!items.length && !todayItems.length) continue;
    jobs.push({ userId: p.user_id, famIds, run: () => sendReminder({ to: m.email, name: m.name, lang, city: cityById(p.city).name, items, today: todayItems, userId: p.user_id }) });
  }

  let sent = 0, failed = 0;
  const queue = jobs.slice(0, DAILY_CAP);
  const worker = async () => {
    for (let j = queue.shift(); j; j = queue.shift()) {
      try {
        await j.run();
        sent++;
        await db.from("reminder_prefs").update({ last_sent: today }).eq("user_id", j.userId);
        if (j.famIds.length) await db.from("family_dates").update({ last_notified: istDay(1) }).in("id", j.famIds);
      } catch (e) {
        failed++;
        console.error("reminder email:", String(e).slice(0, 200));
      }
    }
  };
  await Promise.all(Array.from({ length: 5 }, worker));
  return Response.json({ ok: true, sent, failed, skipped: Math.max(0, jobs.length - DAILY_CAP), rolled: stale?.length ?? 0 });
}
