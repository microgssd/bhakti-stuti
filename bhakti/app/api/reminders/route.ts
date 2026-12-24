import { NextRequest } from "next/server";
import { cityById, todayIn, upcomingEkadashis, upcomingMoonDays, type Tradition } from "@/lib/panchang";
import { pujasOf } from "@/lib/utsav";
import { alsoText, pujaName, RITE, stampText, tithiName, TX } from "@/lib/utsav-text";
import { isLang, t, type Lang } from "@/lib/i18n";

export const runtime = "nodejs";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/[,;]/g, (m) => "\\" + m).replace(/\n/g, "\\n");
const ymd = (d: string) => d.replace(/-/g, "");
const nextDay = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day + 1)).toISOString().slice(0, 10).replace(/-/g, "");
};
/** Fold long lines to 75 octets as RFC 5545 asks. */
function fold(line: string) {
  const bytes = Buffer.from(line, "utf8");
  if (bytes.length <= 75) return line;
  const out: string[] = [];
  let cur = "";
  for (const ch of line) {
    if (Buffer.byteLength(cur + ch, "utf8") > (out.length ? 74 : 75)) { out.push(cur); cur = ch; } else cur += ch;
  }
  out.push(cur);
  return out.join("\r\n ");
}

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const city = cityById(p.get("city"));
  const lang: Lang = isLang(p.get("lang") ?? "") ? (p.get("lang") as Lang) : "en";
  const tradition: Tradition = p.get("tradition") === "vaishnava" ? "vaishnava" : "smarta";
  const types = new Set((p.get("types") ?? "ekadashi,purnima,amavasya").split(","));
  const d = t(lang);
  const only = /^\d{4}-\d{2}-\d{2}$/.test(p.get("only") ?? "") ? p.get("only") : null; // a single fast or puja, from its first day
  const today = todayIn(city);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const fmt = (iso: string) => new Date(iso).toLocaleString(lang === "en" ? "en-IN" : lang === "hi" ? "hi-IN" : "bn-IN", { timeZone: city.tz, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  const events: { uid: string; date: string; title: string; desc: string; group?: string }[] = [];
  if (types.has("ekadashi")) {
    for (const e of upcomingEkadashis(today, city, tradition, only ? 75 : 26)) {
      const name = `${lang === "en" ? e.name.en : e.name[lang]} ${d.calendar.ekadashi}`;
      const parana = `${d.calendar.parana}: ${fmt(e.parana.start)}${e.parana.end ? ` – ${fmt(e.parana.end)}` : ""}`;
      events.push({ uid: `ek-${e.date}-${city.id}`, date: e.date, title: name, desc: `${parana}\n${city.name} · ${tradition === "smarta" ? d.calendar.smarta : d.calendar.vaishnava}\n${d.calendar.disclaimer}` });
    }
  }
  if (types.has("puja")) {
    const from = `${today.y}-${String(today.m).padStart(2, "0")}-${String(today.d).padStart(2, "0")}`;
    for (const p of [...pujasOf(today.y, city), ...pujasOf(today.y + 1, city), ...pujasOf(today.y + 2, city)].filter((x) => (x.e ?? x.d) >= from)) {
      // Durga Puja and Chhath give one entry a day, each with its own times.
      for (const x of p.days ?? [p]) {
        const lines = [
          ...(x.t && x.ts && x.te ? [`${tithiName(x.t)[lang]} ${TX[lang].tithi}: ${stampText(x.ts, city.tz, lang)} – ${stampText(x.te, city.tz, lang)}`] : []),
          ...x.w.map(([r, a, b]) => `${RITE[r][lang]}: ${stampText(a, city.tz, lang)}${b ? ` – ${stampText(b, city.tz, lang)}` : ""}`),
          ...(x === p && p.also ? [alsoText(p, lang)] : []),
        ];
        events.push({ uid: `puja-${x.id}-${x.d}-${city.id}`, date: x.d, group: p.d, title: pujaName(x.id, lang), desc: `${lines.join("\n")}\n${city.name}\n${d.calendar.disclaimer}` });
      }
    }
  }
  for (const m of upcomingMoonDays(today, city, 26)) {
    if (!types.has(m.kind)) continue;
    events.push({ uid: `${m.kind}-${m.date}-${city.id}`, date: m.date, title: m.kind === "purnima" ? d.calendar.purnima : d.calendar.amavasya, desc: `${fmt(m.tithiStart)} – ${fmt(m.tithiEnd)}\n${city.name}\n${d.calendar.disclaimer}` });
  }
  if (only) events.splice(0, events.length, ...events.filter((e) => (e.group ?? e.date) === only));
  events.sort((a, b) => a.date.localeCompare(b.date));

  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Bhakti-Stuti//Calendar//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${esc("Bhakti-Stuti · " + city.name)}`];
  for (const e of events) {
    lines.push(
      "BEGIN:VEVENT", `UID:${e.uid}@bhakti-stuti`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${ymd(e.date)}`, `DTEND;VALUE=DATE:${nextDay(e.date)}`,
      `SUMMARY:${esc(e.title)}`, `DESCRIPTION:${esc(e.desc)}`, "TRANSP:TRANSPARENT",
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(e.title)}`, "TRIGGER:-PT6H", "END:VALARM", "END:VEVENT"
    );
  }
  lines.push("END:VCALENDAR");
  return new Response(lines.map(fold).join("\r\n") + "\r\n", {
    headers: { "content-type": "text/calendar; charset=utf-8", "content-disposition": `attachment; filename="bhakti-stuti-${city.id}.ics"`, "cache-control": "public, s-maxage=21600" },
  });
}
