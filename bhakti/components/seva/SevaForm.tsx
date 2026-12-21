"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { sevaT } from "@/lib/i18n-seva";
import { loadMe } from "../AccountMenu";
import { loadCheckout } from "../JoinButton";
import { DiyaSmall, LeafMessage, LotusBud, LotusMedallion, Marigold, Namaste, OmShield } from "./SevaIcons";

const PRESETS = [51, 101, 251, 501, 1100];
const MIN = 11, MAX = 500000;
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default function SevaForm({ lang }: { lang: Lang }) {
  const s = sevaT(lang);
  const [preset, setPreset] = useState<number | "other">(101);
  const [other, setOther] = useState("");
  const [anon, setAnon] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ field?: "amount" | "email" | "phone"; text: string } | null>(null);
  const [done, setDone] = useState<null | "paid" | "pending">(null);

  useEffect(() => {
    loadMe().then((me) => {
      if (me?.user?.email) setEmail((e) => e || me.user!.email);
      if (me?.user?.name) setName((n) => n || me.user!.name);
    }).catch(() => {});
  }, []);

  const amount = useMemo(() => (preset === "other" ? Math.floor(Number(other.replace(/[^\d]/g, ""))) || 0 : preset), [preset, other]);
  const amountOk = amount >= MIN && amount <= MAX;

  async function offer(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!amountOk) return setErr({ field: "amount", text: s.errAmount });
    if (email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) return setErr({ field: "email", text: s.errEmail });
    if (phone && !/^\+?[0-9][0-9 -]{6,18}$/.test(phone.trim())) return setErr({ field: "phone", text: s.errPhone });
    setBusy(true);
    try {
      const r = await fetch("/api/seva/order", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ amount, anonymous: anon, name: anon ? "" : name, email, phone, message, lang }),
      });
      const o = await r.json().catch(() => ({}));
      if (!r.ok) {
        const map: Record<string, string> = { amount: s.errAmount, email: s.errEmail, phone: s.errPhone, not_configured: s.errNotReady, slow_down: s.errSlow };
        const field = ["amount", "email", "phone"].includes(o.error) ? o.error : undefined;
        setErr({ field, text: map[o.error] ?? s.errFailed });
        return setBusy(false);
      }
      await loadCheckout();
      const rz = new window.Razorpay!({
        key: o.keyId, order_id: o.orderId, amount: o.amount, currency: "INR",
        name: "Bhakti-Stuti", description: lang === "hi" ? "सेवा" : lang === "bn" ? "সেবা" : "Seva",
        prefill: { email: email || undefined, contact: phone || undefined, name: anon ? undefined : name || undefined },
        theme: { color: "#7a1f14" },
        handler: async (resp: Record<string, string>) => {
          const v = await fetch("/api/seva/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(resp) });
          const j = await v.json().catch(() => ({}));
          if (v.ok && j.ok && !j.pending) setDone("paid");
          else if (v.ok && j.pending) setDone("pending");
          else setErr({ text: s.errFailed });
          setBusy(false);
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.on("payment.failed", () => { setErr({ text: s.errFailed }); setBusy(false); });
      rz.open();
    } catch {
      setErr({ text: s.errFailed });
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="sv-thanks" role="status">
        <div className="sv-shower" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => <Marigold key={i} className={`sv-petal p${i}`} />)}
        </div>
        <Namaste className="sv-thanks-ic" />
        <h2>{s.thanksTitle}</h2>
        <p className="sv-thanks-bless">{done === "paid" ? s.thanks : s.pending}</p>
        {done === "paid" && email && <p className="sv-muted">{s.thanksMail}</p>}
        <div className="sv-thanks-row">
          <button type="button" className="sv-ghost" onClick={() => { setDone(null); setMessage(""); }}>{s.again}</button>
          <Link href={`/${lang}`} className="sv-ghost">{s.home}</Link>
        </div>
      </div>
    );
  }

  const opt = <span className="sv-opt">({s.optional})</span>;
  return (
    <form className="sv-form" onSubmit={offer} noValidate>
      <div className="sv-form-head">
        <LotusMedallion className="sv-form-ic" />
        <h2>{s.formTitle}</h2>
        <p>{s.formLead}</p>
      </div>

      <fieldset className="sv-amounts">
        <legend>{s.amount}</legend>
        <div className="sv-chips">
          {PRESETS.map((p) => (
            <button type="button" key={p} className={`sv-chip${preset === p ? " on" : ""}`} aria-pressed={preset === p} onClick={() => { setPreset(p); setErr(null); }}>
              {inr(p)}
            </button>
          ))}
          <button type="button" className={`sv-chip sv-chip-other${preset === "other" ? " on" : ""}`} aria-pressed={preset === "other"} onClick={() => setPreset("other")}>
            {s.other}
          </button>
        </div>
        {preset === "other" && (
          <label className="sv-other">
            <span aria-hidden="true">₹</span>
            <input inputMode="numeric" autoFocus placeholder={s.otherPh} value={other} aria-invalid={err?.field === "amount"}
              onChange={(e) => { setOther(e.target.value.replace(/[^\d]/g, "").slice(0, 6)); setErr(null); }} />
            <small>{s.min}</small>
          </label>
        )}
        {err?.field === "amount" && <p className="sv-err">{err.text}</p>}
      </fieldset>

      <label className={`sv-anon${anon ? " on" : ""}`}>
        <LotusBud className="sv-anon-ic" />
        <span className="sv-anon-t"><b>{s.anon}</b><small>{s.anonHint}</small></span>
        <input type="checkbox" role="switch" checked={anon} onChange={(e) => setAnon(e.target.checked)} />
        <span className="sv-switch" aria-hidden="true" />
      </label>

      <div className="sv-fields">
        {!anon && (
          <label className="sv-field sv-wide">
            <span>{s.name} {opt}</span>
            <input value={name} maxLength={80} autoComplete="name" onChange={(e) => setName(e.target.value)} />
          </label>
        )}
        <label className="sv-field">
          <span>{s.email} {opt}</span>
          <input type="email" value={email} maxLength={254} autoComplete="email" aria-invalid={err?.field === "email"} onChange={(e) => { setEmail(e.target.value); setErr(null); }} />
          {err?.field === "email" && <em className="sv-err">{err.text}</em>}
        </label>
        <label className="sv-field">
          <span>{s.phone} {opt}</span>
          <input type="tel" value={phone} maxLength={20} autoComplete="tel" aria-invalid={err?.field === "phone"} onChange={(e) => { setPhone(e.target.value); setErr(null); }} />
          {err?.field === "phone" && <em className="sv-err">{err.text}</em>}
        </label>
        <p className="sv-hint sv-wide">{s.contactHint}</p>
        <label className="sv-field sv-wide sv-msg">
          <span><LeafMessage className="sv-msg-ic" />{s.message} {opt}</span>
          <textarea rows={3} value={message} maxLength={600} placeholder={s.messagePh} onChange={(e) => setMessage(e.target.value)} />
          <small className="sv-count">{message.length}/600</small>
        </label>
      </div>

      {err && !err.field && <p className="sv-err sv-err-main" role="alert">{err.text}</p>}

      <button type="submit" className="sv-pay" disabled={busy}>
        <DiyaSmall className="sv-pay-ic" />
        {busy ? s.busy : s.pay(amountOk ? inr(amount) : "")}
      </button>
      <p className="sv-secure"><OmShield className="sv-secure-ic" />{s.secure}</p>
      <p className="sv-fine">{s.privacy}</p>
      <p className="sv-fine">{s.note}</p>
    </form>
  );
}
