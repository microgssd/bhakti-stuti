"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { rupees } from "@/lib/membership";
import { acc } from "@/lib/i18n-account";
import { signInWithGoogle } from "@/lib/signin";
import { GoogleMark, loadMe, type Me } from "./AccountMenu";
import { SHOW } from "@/lib/switches";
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

/** Google Play's own page for this app's subscription (membership bought in the Android app). */
const PLAY_MANAGE = `https://play.google.com/store/account/subscriptions?sku=${process.env.NEXT_PUBLIC_PLAY_MEMBERSHIP_PRODUCT || "bhakti_membership"}&package=com.bhaktistuti.bhakti_stuti`;

/** Apple's own page for the person's App Store subscriptions (opens the App Store on an iPhone). */
const APPLE_MANAGE = "https://apps.apple.com/account/subscriptions";

type Plan = "monthly" | "lifetime";
type MeX = Me & { source?: string | null; lifetime?: boolean; appleRenewing?: boolean };

const fmtDate = (iso: string, lang: Lang) => new Date(iso).toLocaleDateString(lang === "en" ? "en-IN" : lang === "hi" ? "hi-IN" : "bn-IN", { day: "numeric", month: "long", year: "numeric" });

export default function JoinButton({ lang, compact = false, lifetimePaise = 149900 }: { lang: Lang; compact?: boolean; lifetimePaise?: number }) {
  const a = acc(lang);
  const [me, setMe] = useState<MeX | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [plan, setPlan] = useState<Plan>("lifetime");
  useEffect(() => { loadMe().then((m) => setMe(m as MeX)); }, []);
  // The Android app (installed from the website) opens this page with the plan already chosen there.
  useEffect(() => { try { if (new URLSearchParams(window.location.search).get("plan") === "monthly") setPlan("monthly"); } catch {} }, []);
  const refresh = async () => { const m = (await loadMe(true)) as MeX; setMe(m); return m; };
  const price = rupees(lifetimePaise);
  const light = { borderColor: "#f2f0ea", color: "#f2f0ea", alignSelf: "flex-start" } as const;

  if (!me) return <span className="mono">…</span>;
  if (compact) {
    // Second call to action lower on the page: the choice itself lives in the plan box.
    if (me.member || !SHOW.membership) return null;
    return <a className="btn solid" href="#plans">{a.seePlans} →</a>;
  }
  if (!SHOW.membership && !(me.user && me.member)) return null; // the page says where membership is sold
  if (!me.enabled) return <p className="mono" style={{ margin: 0, opacity: 0.8 }}>{a.notReady}</p>;

  /** Lifetime through a one-time Razorpay order (also the upgrade for monthly members). */
  async function buyLifetime() {
    setBusy(true); setMsg(a.paying);
    try {
      const r = await fetch("/api/membership/lifetime", { method: "POST" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      await loadCheckout();
      const rz = new window.Razorpay!({
        key: j.key,
        order_id: j.order_id,
        amount: j.amount,
        currency: "INR",
        name: "Bhakti-Stuti",
        description: `Lifetime membership · ${price}`,
        prefill: { email: j.email, name: j.name },
        theme: { color: "#C4211A" },
        handler: async (resp: Record<string, string>) => {
          const v = await fetch("/api/membership/lifetime/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(resp) });
          const k = await v.json().catch(() => ({}));
          setMsg(!v.ok ? a.payFail : k.pending ? a.payPending : a.lifetimeOk);
          let m = await refresh();
          // Lifetime turns on only after Razorpay confirms the payment; check again for a short while.
          for (let i = 0; v.ok && k.pending && !m.lifetime && i < 8; i++) {
            await new Promise((res) => setTimeout(res, 8000));
            m = await refresh();
            if (m.lifetime) setMsg(a.lifetimeOk);
          }
          setBusy(false);
        },
        modal: { ondismiss: () => { setBusy(false); setMsg(null); } },
      });
      rz.on("payment.failed", () => { setMsg(a.payFail); setBusy(false); });
      rz.open();
    } catch (e) {
      const code = String((e as Error).message);
      setMsg(code === "not_configured" ? a.notReady : a.payFail);
      setBusy(false);
    }
  }

  /** Monthly through a Razorpay subscription (unchanged flow). */
  async function joinMonthly() {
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
          const k = await v.json().catch(() => ({}));
          setMsg(!v.ok ? a.payFail : k.pending ? a.payPending : a.payOk);
          let m = await refresh();
          // Membership turns on only after Razorpay confirms the charge; check again for a short while.
          for (let i = 0; v.ok && k.pending && !m.member && i < 8; i++) {
            await new Promise((res) => setTimeout(res, 8000));
            m = await refresh();
            if (m.member) setMsg(a.payOk);
          }
          setBusy(false);
        },
        modal: { ondismiss: () => { setBusy(false); setMsg(null); } },
      });
      rz.on("payment.failed", () => { setMsg(a.payFail); setBusy(false); });
      rz.open();
    } catch (e) {
      const code = String((e as Error).message);
      setMsg(code === "not_configured" ? a.notReady : code === "play_member" ? a.playAlready : code === "apple_member" ? a.appleAlready : a.payFail);
      setBusy(false);
    }
  }

  const note = (t: string) => <p className="mono" style={{ margin: 0, fontSize: 12, opacity: 0.75, lineHeight: 1.6 }}>{t}</p>;
  const status = msg && <span aria-live="polite">{msg}</span>;

  // ---- Lifetime member
  if (me.user && me.lifetime) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <b style={{ fontSize: 22 }}>★ {a.lifetimeMember}</b>
        <span>{a.lifetimeSince.replace("{d}", fmtDate(me.memberSince ?? new Date().toISOString(), lang))}</span>
        {me.appleRenewing && (
          <>
            <span style={{ color: "#f2b8a0" }}>{a.appleRenewing}</span>
            <a className="btn" style={light} href={APPLE_MANAGE} target="_blank" rel="noopener noreferrer">{a.manageApple} ↗</a>
          </>
        )}
        {status}
      </div>
    );
  }

  // ---- Monthly member (website, Google Play or App Store): status, management, and the Lifetime upgrade
  if (me.user && me.member && me.memberUntil) {
    const until = fmtDate(me.memberUntil, lang);
    const play = me.source === "google", apple = me.source === "apple";
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <b style={{ fontSize: 22 }}>★ {a.youAreMember}</b>
        {play ? (
          <>
            <span>{me.status === "play_canceled" ? a.playCancelled.replace("{d}", until) : a.validUntil.replace("{d}", until)}</span>
            <span style={{ opacity: 0.85 }}>{a.playManaged}</span>
            <a className="btn" style={light} href={PLAY_MANAGE} target="_blank" rel="noopener noreferrer">{a.managePlay} ↗</a>
          </>
        ) : apple ? (
          <>
            <span>{me.status === "apple_canceled" ? a.appleCancelled.replace("{d}", until) : a.validUntil.replace("{d}", until)}</span>
            <span style={{ opacity: 0.85 }}>{a.appleManaged}</span>
          </>
        ) : (
          <span>{me.status === "cancelled" ? a.cancelled.replace("{d}", until) : a.validUntil.replace("{d}", until)}</span>
        )}
        {!play && !apple && me.status !== "cancelled" && (
          <button type="button" className="btn" style={light} disabled={busy}
            onClick={async () => {
              if (!window.confirm(a.confirmCancel)) return;
              setBusy(true);
              const r = await fetch("/api/membership/cancel", { method: "POST" });
              setBusy(false);
              if (r.ok) await refresh();
            }}>
            {a.cancel}
          </button>
        )}
        {SHOW.membership && <>
        <hr style={{ border: 0, borderTop: "1px solid rgba(242,240,234,.25)", width: "100%", margin: "6px 0" }} />
        <button type="button" className="btn solid light" disabled={busy} onClick={buyLifetime}>{a.upgradeLifetime.replace("{p}", price)}</button>
        {note(apple ? a.upgradeNote + " " + a.appleRenewing : a.upgradeNote)}
        </>}
        {status}
      </div>
    );
  }

  // ---- Not a member: choose a plan (signed out: sign in first, the choice stays visible)
  const opt = (p: Plan, name: string, sub: string, amount: string, per: string, tag?: string) => (
    <button type="button" role="radio" aria-checked={plan === p} className={`pl-opt${plan === p ? " on" : ""}`} onClick={() => setPlan(p)}>
      {tag && <span className="pl-tag">{tag}</span>}
      <span className="pl-dot" aria-hidden="true" />
      <span className="pl-txt"><span className="pl-name">{name}</span><span className="pl-sub">{sub}</span></span>
      <span className="pl-amt">{amount}<small>{per}</small></span>
    </button>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="pl-opts" role="radiogroup" aria-label={a.member}>
        {opt("monthly", a.planMonthly, a.planMonthlySub, a.mPrice, a.perMonth)}
        {opt("lifetime", a.planLifetime, a.planLifetimeSub, price, a.oneTime, a.bestValue)}
      </div>
      {!me.user ? (
        <button type="button" className="btn solid light" onClick={() => signInWithGoogle()}>
          <GoogleMark /> &nbsp;{a.signInToJoin}
        </button>
      ) : plan === "lifetime" ? (
        <button type="button" className="btn solid light pl-go" disabled={busy} onClick={buyLifetime}>{a.getLifetime.replace("{p}", price)}</button>
      ) : (
        <button type="button" className="btn solid light pl-go" disabled={busy} onClick={joinMonthly}>{a.joinMonthly}</button>
      )}
      {note(plan === "lifetime" ? a.lifetimeNote : a.monthlyNote)}
      {status}
    </div>
  );
}
