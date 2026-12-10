import { NextRequest } from "next/server";
import { cityById, todayIn, upcomingEkadashis, upcomingMoonDays, type Tradition } from "@/lib/panchang";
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
  const today = todayIn(city);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const fmt = (iso: string) => new Date(iso).toLocaleString(lang === "en" ? "en-IN" : lang === "hi" ? "hi-IN" : "bn-IN", { timeZone: city.tz, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  const events: { uid: string; date: string; title: string; desc: string }[] = [];
  if (types.has("ekadashi")) {
    for (const e of upcomingEkadashis(today, city, tradition, 26)) {
      const name = `${lang === "en" ? e.name.en : e.name[lang]} ${d.calendar.ekadashi}`;
      const parana = `${d.calendar.parana}: ${fmt(e.parana.start)}${e.parana.end ? ` – ${fmt(e.parana.end)}` : ""}`;
      events.push({ uid: `ek-${e.date}-${city.id}`, date: e.date, title: name, desc: `${parana}\n${city.name} · ${tradition === "smarta" ? d.calendar.smarta : d.calendar.vaishnava}\n${d.calendar.disclaimer}` });
    }
  }
  for (const m of upcomingMoonDays(today, city, 26)) {
    if (!types.has(m.kind)) continue;
    events.push({ uid: `${m.kind}-${m.date}-${city.id}`, date: m.date, title: m.kind === "purnima" ? d.calendar.purnima : d.calendar.amavasya, desc: `${fmt(m.tithiStart)} – ${fmt(m.tithiEnd)}\n${city.name}\n${d.calendar.disclaimer}` });
  }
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
