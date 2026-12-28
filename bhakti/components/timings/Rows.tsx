"use client";
import Link from "next/link";
import { useId, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { num } from "@/lib/i18n";
import { alsoText, clockOf, dayText, ekName, inDays, MOON, PUJA, pujaLink, pujaName, RITE, stampText, timeText, tithiName, TX, type EkRow, type MoonRow, type Puja, type PujaDay, type When } from "@/lib/utsav-text";

type Ctx = { lang: Lang; tz: string; city: string; trad: "smarta" | "vaishnava" };

const Line = ({ k, v }: { k: string; v: string }) => <p><span>{k}</span><b>{v}</b></p>;

/** "11:02 AM – 3:02 PM"; the end carries its date when it is another day than `day`. */
function span([, a, b]: When, day: string, tz: string, lang: Lang) {
  const s = clockOf(a, tz).day === day ? timeText(a, tz, lang) : stampText(a, tz, lang);
  if (!b) return s;
  return `${s} – ${clockOf(b, tz).day === clockOf(a, tz).day ? timeText(b, tz, lang) : stampText(b, tz, lang)}`;
}

export const remindHref = (c: Ctx, type: "ekadashi" | "puja" | "purnima" | "amavasya", d: string) => `/api/reminders?${new URLSearchParams({ city: c.city, tradition: c.trad, lang: c.lang, types: type, only: d })}`;

export function EkDetails({ e, other, c, actions = true }: { e: EkRow; other?: EkRow; c: Ctx; actions?: boolean }) {
  const t = TX[c.lang];
  const pd = clockOf(e.ps, c.tz).day;
  return (
    <div className="tm-det">
      <div><h4>{t.ekTithi}</h4><Line k={t.begins} v={stampText(e.tithiStart, c.tz, c.lang)} /><Line k={t.ends} v={stampText(e.tithiEnd, c.tz, c.lang)} /></div>
      <div><h4>{t.parana}</h4><Line k={dayText(pd, c.lang)} v={e.pe ? `${timeText(e.ps, c.tz, c.lang)} – ${timeText(e.pe, c.tz, c.lang)}` : t.from.replace("{t}", timeText(e.ps, c.tz, c.lang))} /></div>
      {other && other.d !== e.d && <div className="tm-note"><b>{c.trad === "smarta" ? t.vaishnava : t.smarta}</b> {t.fast}: {dayText(other.d, c.lang, { weekday: "long", day: "numeric", month: "long" })}</div>}
      {actions && <div className="tm-act"><a href={remindHref(c, "ekadashi", e.d)} download>{t.remind}</a><Link href={`/${c.lang}/vrat/ekadashi`}>{t.katha}</Link></div>}
    </div>
  );
}

function Tithi({ x, c }: { x: PujaDay; c: Ctx }) {
  const t = TX[c.lang];
  if (!x.t || !x.ts || !x.te) return null;
  const n = tithiName(x.t)[c.lang];
  return <div><h4>{n} {t.tithi}</h4><Line k={t.begins} v={stampText(x.ts, c.tz, c.lang)} /><Line k={t.ends} v={stampText(x.te, c.tz, c.lang)} /></div>;
}
const Rites = ({ x, c }: { x: PujaDay; c: Ctx }) => <>{x.w.map((w) => <Line key={w[0]} k={RITE[w[0]][c.lang]} v={span(w, x.d, c.tz, c.lang)} />)}</>;

export function PujaDetails({ p, c, about = true, actions = true }: { p: Puja; c: Ctx; about?: boolean; actions?: boolean }) {
  const t = TX[c.lang], link = pujaLink(p, c.lang, c.city), also = alsoText(p, c.lang), text = PUJA[p.id]?.about[c.lang];
  return (
    <div className="tm-det">
      {about && text && <p className="tm-about">{text}</p>}
      <Tithi x={p} c={c} />
      {p.w.length > 0 && <div><Rites x={p} c={c} /></div>}
      {p.days?.map((x) => (
        <div key={x.id}>
          <h4 className="tm-day"><span>{pujaName(x.id, c.lang)}</span><span>{dayText(x.d, c.lang, { weekday: "short", day: "numeric", month: "long" })}</span></h4>
          {x.ts && x.te && <><Line k={t.tb} v={stampText(x.ts, c.tz, c.lang)} /><Line k={t.te} v={stampText(x.te, c.tz, c.lang)} /></>}
          <Rites x={x} c={c} />
        </div>
      ))}
      {also && <div className="tm-note">{also}</div>}
      {actions && <div className="tm-act"><a href={remindHref(c, "puja", p.d)} download>{t.remind}</a>{link && <Link href={link.href}>{link.vidhi ? t.vidhi : t.more}</Link>}</div>}
    </div>
  );
}

export function MoonDetails({ m, pujas, c }: { m: MoonRow; pujas: string[]; c: Ctx }) {
  const t = TX[c.lang], full = m.k === "purnima";
  return (
    <div className="tm-det">
      <p className="tm-about">{(full ? MOON.aboutPurnima : MOON.aboutAmavasya)[c.lang]}</p>
      <div><h4>{MOON[m.k][c.lang]} {t.tithi}</h4><Line k={t.begins} v={stampText(m.ts, c.tz, c.lang)} /><Line k={t.ends} v={stampText(m.te, c.tz, c.lang)} /></div>
      {pujas.length > 0 && <div className="tm-note">{MOON.also[c.lang]}: {pujas.join(", ")}</div>}
      <div className="tm-act"><a href={remindHref(c, m.k, m.d)} download>{t.remind}</a>{full ? <Link href={`/${c.lang}/vrat/purnima-vrat`}>{t.katha}</Link> : <Link href={`/${c.lang}/vidhi/amavasya-tarpan`}>{t.vidhi}</Link>}</div>
    </div>
  );
}

const Chevron = () => <svg className="tm-cv" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>;

/** A day that opens to its timings. */
export function DayRow({ d, title, sub, lang, id, defaultOpen = false, past = false, children }: { d: string; title: string; sub: React.ReactNode; lang: Lang; id?: string; defaultOpen?: boolean; past?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  const uid = useId();
  return (
    <div className={`tm-row${open ? " on" : ""}${past ? " past" : ""}`} id={id}>
      <button type="button" aria-expanded={open} aria-controls={uid} onClick={() => setOpen((o) => !o)}>
        <span className="tm-dt"><b>{num(Number(d.slice(8)), lang)}</b><small>{dayText(d, lang, { weekday: "short" })}</small></span>
        <span className="tm-nm"><b>{title}</b><small>{sub}</small></span>
        <Chevron />
      </button>
      <div id={uid} hidden={!open}>{open && children}</div>
    </div>
  );
}

export function EkadashiRow({ e, other, c, today, id, defaultOpen, month = false }: { e: EkRow; other?: EkRow; month?: boolean; c: Ctx; today: string; id?: string; defaultOpen?: boolean }) {
  const t = TX[c.lang];
  const sub = `${month ? `${dayText(e.d, c.lang)}, ` : ""}${e.paksha === "shukla" ? t.shukla : t.krishna}${other && other.d !== e.d ? `, ${c.trad === "smarta" ? t.vaishnava : t.smarta}: ${dayText(other.d, c.lang)}` : ""}`;
  return <DayRow d={e.d} title={ekName(e, c.lang)} sub={sub} lang={c.lang} id={id} defaultOpen={defaultOpen} past={e.d < today}><EkDetails e={e} other={other} c={c} /></DayRow>;
}

export function PujaRow({ p, c, today, id, defaultOpen }: { p: Puja; c: Ctx; today: string; id?: string; defaultOpen?: boolean }) {
  const last = p.e ?? p.d;
  const near = last >= today && inDays(today, p.d, c.lang);
  const main = p.w[0];
  const sub = p.e ? `${dayText(p.d, c.lang)} – ${dayText(p.e, c.lang)}` : main ? `${RITE[main[0]][c.lang]}: ${span(main, p.d, c.tz, c.lang)}` : near || dayText(p.d, c.lang, { weekday: "long" });
  return <DayRow d={p.d} title={pujaName(p.id, c.lang)} sub={sub} lang={c.lang} id={id} defaultOpen={defaultOpen} past={last < today}><PujaDetails p={p} c={c} /></DayRow>;
}

export function MoonDayRow({ m, pujas, c, today }: { m: MoonRow; pujas: string[]; c: Ctx; today: string }) {
  const sub = <>{stampText(m.ts, c.tz, c.lang)} – {stampText(m.te, c.tz, c.lang)}{pujas.length > 0 && <><br />{pujas.join(", ")}</>}</>;
  return <DayRow d={m.d} title={MOON[m.k][c.lang]} sub={sub} lang={c.lang} id={`m-${m.d}`} past={m.d < today}><MoonDetails m={m} pujas={pujas} c={c} /></DayRow>;
}
