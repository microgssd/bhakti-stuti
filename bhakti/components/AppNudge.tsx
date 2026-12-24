"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { ANDROID_APP_URL, androidAppHref } from "@/lib/app-links";
import AppDownloadButton from "./AppDownloadButton";

const T = {
  en: { msg: "For the best experience, try the Bhakti-Stuti mobile app", sub: "Vrat trackers with reminders, japa counter, offline reading and smooth scrolling.", cta: "Download the app", top: "Free · Android", soon: "Android app coming soon", hide: "Hide" },
  hi: { msg: "बेहतरीन अनुभव के लिए भक्ति-स्तुति मोबाइल ऐप आज़माएँ", sub: "स्मरण के साथ व्रत ट्रैकर, जप गणक, ऑफ़लाइन पाठ और सहज स्क्रॉलिंग।", cta: "ऐप डाउनलोड करें", top: "मुफ़्त · Android", soon: "Android ऐप जल्द आ रहा है", hide: "छिपाएँ" },
  bn: { msg: "সেরা অভিজ্ঞতার জন্য ভক্তি-স্তুতি মোবাইল অ্যাপ ব্যবহার করে দেখুন", sub: "স্মরণসহ ব্রত ট্র্যাকার, জপ গণক, অফলাইনে পাঠ আর মসৃণ স্ক্রলিং।", cta: "অ্যাপ ডাউনলোড করুন", top: "বিনামূল্যে · Android", soon: "Android অ্যাপ শীঘ্রই আসছে", hide: "লুকান" },
} satisfies Record<Lang, Record<string, string>>;

const KEY = "bhakti-app-nudge-hidden";

/** "For the best experience, try the mobile app". Hidden for 30 days once dismissed. */
export default function AppNudge({ lang, compact = false, bar = false }: { lang: Lang; compact?: boolean; bar?: boolean }) {
  const d = T[lang];
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    try { const t = Number(localStorage.getItem(KEY) || 0); setHidden(Date.now() - t < 30 * 86400_000); } catch { setHidden(false); }
  }, []);
  // The thin site-wide bar stays off the pages that show the full message (home, vrat, app).
  const path = usePathname() ?? "";
  if (hidden || (bar && /^\/(en|hi|bn)(\/vrat(\/.*)?|\/app)?\/?$/.test(path))) return null;
  const hide = () => { setHidden(true); try { localStorage.setItem(KEY, String(Date.now())); } catch {} };
  if (bar) {
    return (
      <aside className="app-bar" aria-label={d.msg}>
        <span>📱 {d.msg}</span>
        <a href={androidAppHref(lang)} {...(ANDROID_APP_URL ? { target: "_blank", rel: "noopener" } : {})}>{d.cta} →</a>
        <button onClick={hide} aria-label={d.hide}>×</button>
      </aside>
    );
  }
  return (
    <aside className={`app-nudge${compact ? " compact" : ""}`} aria-label={d.msg}>
      <span className="an-phone" aria-hidden="true">
        <svg width="26" height="40" viewBox="0 0 26 40"><rect x="1.5" y="1.5" width="23" height="37" rx="5" fill="#0e0e0e" /><rect x="4" y="6" width="18" height="27" rx="2" fill="#f2f0ea" /><text x="13" y="24" textAnchor="middle" fontSize="11" fill="#c4211a" fontFamily="serif">भ</text></svg>
      </span>
      <span className="an-copy">
        <b>{d.msg}</b>
        {!compact && <span className="muted">{d.sub}</span>}
      </span>
      <AppDownloadButton href={androidAppHref(lang)} top={d.top} label={d.cta} external={!!ANDROID_APP_URL} />
      <button className="an-x" onClick={hide} aria-label={d.hide}>×</button>
    </aside>
  );
}
