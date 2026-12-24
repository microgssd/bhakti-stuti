"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LANGS, DICTS, type Lang } from "@/lib/i18n";
import { rememberLang } from "./SiteHeader";

const NATIVE: Record<Lang, { name: string; hint: string }> = {
  en: { name: "English", hint: "Read in English" },
  hi: { name: "हिंदी", hint: "हिंदी में पढ़ें" },
  bn: { name: "বাংলা", hint: "বাংলায় পড়ুন" },
};

export default function LanguageGate({ lang }: { lang: Lang }) {
  const path = usePathname() || `/${lang}`;
  const [show, setShow] = useState(false);
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem("bhakti-lang"); } catch {}
    if (!saved) setShow(true);
  }, []);
  useEffect(() => {
    document.body.style.overflow = show ? "hidden" : "";
  }, [show]);
  if (!show) return null;
  const choose = (l: Lang) => {
    rememberLang(l);
    if (l === lang) return setShow(false);
    const rest = path.split("/").slice(2).join("/");
    window.location.href = `/${l}${rest ? "/" + rest : ""}${window.location.search}`;
  };
  return (
    <div className="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title">
      <div className="gate-box">
        <span className="gate-om" aria-hidden="true">ॐ</span>
        <h2 id="gate-title">{LANGS.map((l) => DICTS[l].picker.title).join(" · ")}</h2>
        <div className="gate-options">
          {LANGS.map((l) => (
            <button key={l} lang={l} onClick={() => choose(l)} autoFocus={l === lang}>
              <b>{NATIVE[l].name}</b>
              <span>{NATIVE[l].hint}</span>
            </button>
          ))}
        </div>
        <p className="mono muted" style={{ margin: 0 }}>{DICTS[lang].picker.sub}</p>
      </div>
    </div>
  );
}
