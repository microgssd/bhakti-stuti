"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import type { Stotra, StotraScript } from "@/lib/stotras";

const KEY = "bhakti-stotra-script";
const EVT = "bhakti-stotra-script";
const SCRIPTS: [StotraScript, string][] = [["deva", "देवनागरी"], ["beng", "বাংলা হরফ"], ["latn", "English letters"]];
const PREVIEW = 4;
const T = {
  en: { sa: "original Sanskrit", hi: "original Hindi", more: "Read full stotra ({n} lines)", less: "Show less" },
  hi: { sa: "मूल संस्कृत", hi: "मूल हिन्दी", more: "पूरा पाठ पढ़ें ({n} पंक्तियाँ)", less: "कम दिखाएँ" },
  bn: { sa: "মূল সংস্কৃত", hi: "মূল হিন্দি", more: "পুরো পাঠ পড়ুন ({n} লাইন)", less: "কম দেখান" },
};
const def = (l: Lang): StotraScript => (l === "hi" ? "deva" : l === "bn" ? "beng" : "latn");
const textLang: Record<StotraScript, string> = { deva: "sa", beng: "bn", latn: "sa-Latn" };

/** One stotra with a script switch. The chosen script is shared by every card and remembered. */
export default function StotraCard({ lang, s }: { lang: Lang; s: Stotra }) {
  const d = T[lang];
  const [script, setScript] = useState<StotraScript>(def(lang));
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const read = () => { try { const v = localStorage.getItem(KEY); if (v === "deva" || v === "beng" || v === "latn") setScript(v); } catch {} };
    read();
    window.addEventListener(EVT, read);
    return () => window.removeEventListener(EVT, read);
  }, []);
  const pick = (v: StotraScript) => {
    setScript(v);
    try { localStorage.setItem(KEY, v); } catch {}
    window.dispatchEvent(new Event(EVT));
  };
  const lines = s.lines[script];
  const shown = open ? lines : lines.slice(0, PREVIEW);
  return (
    <article className="stotra-card">
      <h3>{s.title[lang]}</h3>
      <p className="st-src">{s.source[lang]} · {s.lang === "hi" ? d.hi : d.sa}</p>
      <div className="st-scripts" role="tablist">
        {SCRIPTS.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={k === script} className={k === script ? "on" : ""} onClick={() => pick(k)}>{label}</button>
        ))}
      </div>
      <div className={`st-text st-${script}`} lang={textLang[script]}>
        {shown.map((line, i) => <p key={i} className={line.includes("॥") ? "verse-end" : ""}>{line}</p>)}
      </div>
      {lines.length > PREVIEW && (
        <button className="st-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? d.less : d.more.replace("{n}", String(lines.length))}
        </button>
      )}
    </article>
  );
}
