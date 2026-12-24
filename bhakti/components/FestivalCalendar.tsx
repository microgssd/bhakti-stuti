import type { Lang } from "@/lib/i18n";

export type Mark = { id: string; name: string; start: string; end: string; main: string; tone: string };

const WEEK: Record<Lang, string[]> = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  hi: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"],
  bn: ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"],
};
const iso = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/**
 * Month grids for the chosen dates. Each festival is marked on every day it covers (bold on its main day) and
 * links down to its kit. Days outside the range are dimmed. Server-rendered, no script.
 */
export default function FestivalCalendar({ from, to, lang, marks }: { from: string; to: string; lang: Lang; marks: Mark[] }) {
  const loc = lang === "en" ? "en-IN" : lang === "hi" ? "hi-IN" : "bn-IN";
  const num = new Intl.NumberFormat(loc);
  const months: { y: number; m: number }[] = [];
  let [y, m] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  while ((y < ty || (y === ty && m <= tm)) && months.length < 14) { months.push({ y, m }); m++; if (m > 12) { m = 1; y++; } }
  return (
    <div className="fest-cal">
      {months.map(({ y, m }) => {
        const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
        const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
        const title = new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString(loc, { month: "long", year: "numeric", timeZone: "UTC" });
        const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
        return (
          <section key={`${y}-${m}`} className="fest-month" aria-label={title}>
            <h3>{title}</h3>
            <div className="fest-grid" role="grid">
              {WEEK[lang].map((w) => <span key={w} className="wd" role="columnheader">{w}</span>)}
              {cells.map((d, i) => {
                if (d === null) return <span key={`e${i}`} className="cell empty" />;
                const date = iso(y, m, d);
                const out = date < from || date > to;
                const here = out ? [] : marks.filter((k) => date >= k.start && date <= k.end);
                const main = here.filter((k) => k.main === date);
                const rest = here.filter((k) => k.main !== date);
                const shown = [...main, ...rest].slice(0, 3);
                return (
                  <span key={date} className={`cell${out ? " out" : ""}${main.length ? " has" : here.length ? " span" : ""}`} role="gridcell">
                    <span className="dn">{num.format(d)}</span>
                    {shown.map((k) => (
                      <a key={k.id} href={`#${k.id}`} className={`chip t-${k.tone}${k.main === date ? " main" : ""}`} title={k.name}>{k.name}</a>
                    ))}
                    {here.length > shown.length && <span className="more">+{num.format(here.length - shown.length)}</span>}
                  </span>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
