"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { shopT } from "@/lib/i18n-shop";
import { booksT } from "@/lib/i18n-books";
import { MAX_DOWNLOADS_HINT } from "@/lib/books-hint";
import { loadMe, type Me } from "./AccountMenu";
import { loadCheckout } from "./JoinButton";

type Option = { code: string; name: string };

/** Language picker + Razorpay checkout for one PDF book. Members get a free download instead. */
export default function BuyPdf({ slug, title, price, options, initial, lang, memberIncluded, checkoutOn }: {
  slug: string; title: string; price: number; options: Option[]; initial: string; lang: Lang; memberIncluded: boolean; checkoutOn: boolean;
}) {
  const s = shopT(lang);
  const b = booksT(lang);
  const [file, setFile] = useState(initial);
  const [owned, setOwned] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [askEmail, setAskEmail] = useState(false);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [download, setDownload] = useState<string | null>(null);
  useEffect(() => { loadMe().then(setMe); }, []);
  // Already in this account's library (bought here or in the app, or a member book)? Then offer Read, never a second payment.
  useEffect(() => {
    if (!me?.user) return;
    fetch("/api/books/mine", { credentials: "same-origin" }).then((r) => r.json()).then((j: { slugs?: string[] }) => setOwned(Boolean(j.slugs?.includes(slug)))).catch(() => {});
  }, [me?.user, slug]);
  const readHref = `/${lang}/my-pdfs/read/${slug}?ed=${file}`;

  const signedIn = Boolean(me?.user);
  const isMember = Boolean(me?.member);
  const priceText = `₹${price.toLocaleString("en-IN")}`;

  async function pay() {
    setMsg(null);
    if (!signedIn && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) { setAskEmail(true); if (email) setMsg(s.emailBad); return; }
    setBusy(true);
    try {
      const r = await fetch("/api/shop/order", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug, lang: file, email, siteLang: lang }) });
      const o = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(o.error === "email" ? s.emailBad : o.error === "not_configured" ? s.notReady : o.error === "not_available" ? s.unavailable : s.failed);
      await loadCheckout();
      const rz = new window.Razorpay!({
        key: o.keyId,
        order_id: o.orderId,
        amount: o.amount,
        currency: "INR",
        name: "Bhakti-Stuti",
        description: `${o.name} · ${options.find((x) => x.code === file)?.name ?? file}`,
        prefill: { email: me?.user?.email ?? email },
        theme: { color: "#C4211A" },
        handler: async (resp: Record<string, string>) => {
          const v = await fetch("/api/shop/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(resp) });
          const j = await v.json().catch(() => ({}));
          if (v.ok && j.download) { setDownload(j.download); setMsg(s.paid); }
          else if (v.ok && j.pending) setMsg(s.pending);
          else setMsg(s.failed);
          setBusy(false);
          setAskEmail(false);
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.on("payment.failed", () => { setMsg(s.failed); setBusy(false); });
      rz.open();
    } catch (e) {
      setMsg((e as Error).message === "checkout.js" ? s.failed : (e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="buy-pdf">
      {options.length > 1 ? (
        <label className="mono buy-lang">{s.language}
          <select value={file} onChange={(e) => { setFile(e.target.value); setDownload(null); setMsg(null); }}>
            {options.map((o) => <option key={o.code} value={o.code}>{o.name}</option>)}
          </select>
        </label>
      ) : (
        <span className="mono muted">{options[0]?.name}</span>
      )}

      <p className="buy-once"><b>{b.once}</b>{options.length > 1 ? `: ${options.map((o) => o.name).join(" · ")}` : ""}<br /><span>{b.onceNote(MAX_DOWNLOADS_HINT)}</span></p>

      {download ? (
        <>
          {signedIn && <a className="btn solid" href={readHref} style={{ justifyContent: "center" }}>📖 {b.readNow}</a>}
          <a className={signedIn ? "btn" : "btn solid"} href={download} style={{ justifyContent: "center" }}>↓ {s.download}</a>
          <p className="mono small-note">{s.keepLink}</p>
        </>
      ) : owned ? (
        <>
          <a className="btn solid" href={readHref} style={{ justifyContent: "center" }}>📖 {b.read}</a>
          <a className="btn" href={`/${lang}/my-pdfs`} style={{ justifyContent: "center" }}>{b.title} →</a>
        </>
      ) : memberIncluded && isMember ? (
        <>
          <a className="btn solid" style={{ justifyContent: "center" }} href={readHref}>{b.memberRead}</a>
          <a className="btn" style={{ justifyContent: "center" }} href={`/api/members/pdf?slug=${slug}&file=${file}&site=${lang}`}>↓ {s.download}</a>
        </>
      ) : checkoutOn ? (
        <>
          {askEmail && !signedIn && (
            <label className="mono buy-email">{s.email}
              <input type="email" inputMode="email" autoComplete="email" placeholder={s.emailPh} value={email} onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); pay(); } }} autoFocus />
            </label>
          )}
          <button className="btn solid" type="button" disabled={busy} onClick={pay} style={{ justifyContent: "center" }} aria-label={`${s.buy}: ${title}, ${priceText}`}>
            {busy ? s.working : askEmail && !signedIn ? `${s.pay} ${priceText}` : s.buyFor(priceText)}
          </button>
          <span className="mono small-note">{s.secure}</span>
        </>
      ) : (
        <span className="notice">{s.notReady}</span>
      )}
      {msg && <p className="mono buy-msg" role="status">{msg}</p>}
    </div>
  );
}
