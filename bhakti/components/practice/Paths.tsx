"use client";
import Link from "next/link";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { fill, pt } from "@/lib/i18n-practice";
import { doneCount, isDone, openDays, PATHS, type PathId } from "@/lib/practice";
import { post } from "@/lib/practice-client";

type Row = { path: string; started_on: string; done: string; completed_at: string | null; cert_id: string | null; cert_name: string | null };

export default function Paths({ lang, rows, today }: { lang: Lang; rows: Row[]; today: string }) {
  return (
    <div className="paths">
      {(Object.keys(PATHS) as PathId[]).map((id) => (
        <PathCard key={id} lang={lang} id={id} row={rows.find((r) => r.path === id) ?? null} today={today} />
      ))}
    </div>
  );
}

function PathCard({ lang, id, row: initial, today }: { lang: Lang; id: PathId; row: Row | null; today: string }) {
  const p = pt(lang);
  const def = PATHS[id];
  const [row, setRow] = useState(initial);
  const [msg, setMsg] = useState("");
  const [name, setName] = useState("");

  const act = async (action: string, day?: number) => {
    setMsg("");
    const r = await post<{ started_on?: string; done?: string; completed?: boolean }>("/api/practice/path", { path: id, action, day });
    if (!r.ok) return setMsg(r.error === "slow_down" ? p.slowDown : r.error === "not_open_yet" ? fill(p.opensIn, { n: day ?? "" }) : p.failed);
    if (action === "start" || action === "restart") setRow({ path: id, started_on: r.started_on!, done: r.done ?? "0", completed_at: null, cert_id: null, cert_name: null });
    else setRow((x) => x && { ...x, done: r.done!, completed_at: r.completed ? new Date().toISOString() : null });
  };
  const cert = async () => {
    const r = await post<{ id: string }>("/api/practice/certificate", { path: id, name });
    if (!r.ok) return setMsg(r.error === "name" ? p.certName : p.failed);
    setRow((x) => x && { ...x, cert_id: r.id, cert_name: name });
  };

  const open = row ? openDays(row.started_on, today, def.days) : 0;
  const count = row ? doneCount(row.done, def.days) : 0;
  return (
    <section className="path-card">
      <header>
        <h3>{def.name[lang]}</h3>
        <p className="muted">{def.about[lang]}</p>
      </header>
      {!row ? (
        <button type="button" className="btn solid" onClick={() => act("start")}>{p.start}</button>
      ) : (
        <>
          <p className="mono" style={{ margin: "0 0 10px" }}>{row.completed_at ? p.completed : fill(p.doneOf, { d: count, t: def.days })}</p>
          <ol className="path-days">
            {Array.from({ length: def.days }, (_, i) => i + 1).map((n) => {
              const done = isDone(row.done, n), avail = n <= open;
              return (
                <li key={n} className={done ? "done" : avail ? "open" : "locked"}>
                  <button type="button" disabled={!avail || Boolean(row.completed_at)} aria-pressed={done}
                    title={avail ? def.dayLabel(n, lang) : fill(p.opensIn, { n })} onClick={() => act(done ? "uncheck" : "check", n)}>
                    {done ? "✓" : n}
                  </button>
                </li>
              );
            })}
          </ol>
          {!row.completed_at && open > 0 && (
            <p style={{ margin: "10px 0 0" }}>
              <Link className="btn small" href={`/${lang}${def.dayLink(Math.min(open, def.days))}`}>{fill(p.dayN, { n: Math.min(open, def.days) })} · {def.dayLabel(Math.min(open, def.days), lang)} →</Link>
            </p>
          )}
          {!row.completed_at && <p className="mono muted" style={{ fontSize: 12 }}>{p.pathRule}</p>}
          {row.completed_at && !row.cert_id && (
            <div className="cert-form">
              <label>{p.certName}<input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></label>
              <button type="button" className="btn solid" disabled={name.trim().length < 2} onClick={cert}>{p.getCert}</button>
              <span className="mono muted" style={{ fontSize: 12 }}>{p.certNote}</span>
            </div>
          )}
          {row.cert_id && <p><Link className="btn solid" href={`/${lang}/certificate/${row.cert_id}`}>{p.viewCert} →</Link></p>}
          {!row.cert_id && <button type="button" className="linkish mono" onClick={() => act("restart")}>{p.restart}</button>}
        </>
      )}
      {msg && <p className="mono" style={{ color: "#c4211a", fontSize: 12 }}>{msg}</p>}
    </section>
  );
}
