"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { acc } from "@/lib/i18n-account";
import { signInWithGoogle } from "@/lib/signin";
import { GoogleMark, loadMe } from "./AccountMenu";
import { joinWords } from "@/lib/app-only";
type Device = { id: string; label: string | null; created_at: string; last_seen: string; current: boolean };
type State =
  | { enabled: false }
  | { enabled: true; signedIn: false }
  | { enabled: true; email: string; member: boolean; limit: number; free: number; members: number; thisAllowed: boolean; devices: Device[] };

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

/** Lists the account's devices; remove one to free a place (also how a blocked browser gets in). */
export default function DeviceManager({ lang, next }: { lang: Lang; next: string }) {
  const a = acc(lang);
  const [s, setS] = useState<State | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const load = useCallback(() => fetch("/api/devices", { cache: "no-store" }).then((r) => r.json()).then(setS).catch(() => setS({ enabled: false })), []);
  useEffect(() => { load(); }, [load]);

  const loc = lang === "en" ? "en-IN" : lang === "hi" ? "hi-IN" : "bn-IN";
  const when = (iso: string) => new Date(iso).toLocaleString(loc, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  async function remove(d: Device) {
    if (!confirm(a.devConfirm)) return;
    setBusy(d.id);
    setMsg(null);
    const r = await fetch("/api/devices", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: d.id }) }).then((x) => x.json()).catch(() => null);
    setBusy(null);
    if (r?.signedOut) { window.location.href = next; return; }
    if (r?.thisAllowed) {
      setMsg(a.devNowOk);
      await loadMe(true);
    }
    load();
  }

  if (!s) return <p className="muted" style={{ padding: "40px 0" }}>…</p>;
  const head = (
    <header className="page-top">
      <span className="label">{a.account}</span>
      <h1>{a.devices}</h1>
    </header>
  );
  if (!s.enabled) return head;
  if (!("email" in s)) {
    return (
      <>
        {head}
        <p>{a.devSignedOut}</p>
        <button type="button" className="account-signin" onClick={() => signInWithGoogle(`/${lang}/devices`)}><GoogleMark /> {a.signIn}</button>
      </>
    );
  }
  const blocked = !s.thisAllowed;
  return (
    <>
      {head}
      <p style={{ maxWidth: 680, lineHeight: 1.6 }}>{fill(a.devIntro, { free: s.free, members: s.members })}</p>
      {blocked && <p className="notice" role="alert" style={{ maxWidth: 680 }}><b>{a.devBlockedShort}.</b> {fill(a.devLimitHit, { count: s.devices.length, limit: s.limit })}</p>}
      {msg && <p className="notice" role="status" style={{ maxWidth: 680 }}>{msg} <Link href={next}>→</Link></p>}
      <p className="mono" style={{ fontSize: 13 }}>{s.email} · {fill(a.devCount, { count: s.devices.length, limit: s.limit })}</p>
      <ul className="device-list">
        {s.devices.map((d) => (
          <li key={d.id}>
            <div>
              <b>{d.label || "Browser"}</b>{d.current && <span className="member-chip" style={{ marginLeft: 8 }}>{a.devThis}</span>}
              <span className="muted">{fill(a.devLastUsed, { d: when(d.last_seen) })} · {fill(a.devAdded, { d: when(d.created_at) })}</span>
            </div>
            <button type="button" className="btn small" disabled={busy === d.id} onClick={() => remove(d)}>{d.current ? a.devRemoveThis : a.devRemove}</button>
          </li>
        ))}
      </ul>
      {!s.member && <p><Link className="btn" href={`/${lang}/membership`}>{joinWords(lang, `${fill(a.devUpgrade, { members: s.members })} · ₹199`)}</Link></p>}
      <p className="mono muted" style={{ fontSize: 12, maxWidth: 680 }}>{a.devNote}</p>
    </>
  );
}
