"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { acc } from "@/lib/i18n-account";
import { signInWithGoogle } from "@/lib/signin";
import { GoogleMark, loadMe, type Me } from "./AccountMenu";

declare global {
  interface Window { Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (ev: string, cb: () => void) => void } }
}

export function loadCheckout(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => ok();
    s.onerror = () => fail(new Error("checkout.js"));
    document.body.appendChild(s);
  });
}

const fmtDate = (iso: string, lang: Lang) => new Date(iso).toLocaleDateString(lang === "en" ? "en-IN" : lang === "hi" ? "hi-IN" : "bn-IN", { day: "numeric", month: "long", year: "numeric" });

export default function JoinButton({ lang }: { lang: Lang }) {
  const a = acc(lang);
  const [me, setMe] = useState<Me | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { loadMe().then(setMe); }, []);

  if (!me) return <span className="mono">…</span>;
  if (!me.enabled) return <p className="mono" style={{ margin: 0, opacity: 0.8 }}>{a.notReady}</p>;
  if (!me.user) {
    return (
      <button type="button" className="btn solid light" onClick={() => signInWithGoogle()}>
        <GoogleMark /> &nbsp;{a.signInToJoin}
      </button>
    );
  }
  if (me.member && me.memberUntil) {
    const until = fmtDate(me.memberUntil, lang);
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <b style={{ fontSize: 22 }}>★ {a.youAreMember}</b>
        <span>{me.status === "cancelled" ? a.cancelled.replace("{d}", until) : a.validUntil.replace("{d}", until)}</span>
        {msg && <span>{msg}</span>}
        {me.status !== "cancelled" && (
          <button type="button" className="btn" style={{ borderColor: "#f2f0ea", color: "#f2f0ea", alignSelf: "flex-start" }} disabled={busy}
            onClick={async () => {
              if (!window.confirm(a.confirmCancel)) return;
              setBusy(true);
              const r = await fetch("/api/membership/cancel", { method: "POST" });
              setBusy(false);
              if (r.ok) setMe(await loadMe(true));
            }}>
            {a.cancel}
          </button>
        )}
      </div>
    );
  }

  async function join() {
    setBusy(true); setMsg(a.paying);
    try {
      const r = await fetch("/api/membership/subscribe", { method: "POST" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      await loadCheckout();
      const rz = new window.Razorpay!({
        key: j.key,
        subscription_id: j.subscription_id,
        name: "Bhakti-Stuti",
        description: "Membership · ₹199 / month",
        prefill: { email: j.email, name: j.name },
        theme: { color: "#C4211A" },
        handler: async (resp: Record<string, string>) => {
          const v = await fetch("/api/membership/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(resp) });
          const j = await v.json().catch(() => ({}));
          setMsg(!v.ok ? a.payFail : j.pending ? a.payPending : a.payOk);
          setMe(await loadMe(true));
          // Membership turns on only after Razorpay confirms the charge; check again for a short while.
          if (v.ok && j.pending) {
            for (let i = 0; i < 8; i++) {
              await new Promise((r) => setTimeout(r, 8000));
              const m = await loadMe(true);
              setMe(m);
              if ((m as { member?: boolean })?.member) { setMsg(a.payOk); break; }
            }
          }
          setBusy(false);
        },
        modal: { ondismiss: () => { setBusy(false); setMsg(null); } },
      });
      rz.on("payment.failed", () => { setMsg(a.payFail); setBusy(false); });
      rz.open();
    } catch (e) {
      setMsg(String((e as Error).message) === "not_configured" ? a.notReady : a.payFail);
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <button type="button" className="btn solid light" disabled={busy} onClick={join}>{a.subscribe} →</button>
      {msg && <span aria-live="polite">{msg}</span>}
    </div>
  );
}
