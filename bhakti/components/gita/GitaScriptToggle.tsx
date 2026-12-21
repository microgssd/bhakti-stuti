"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";

type Script = "deva" | "beng" | "latn";
const KEY = "bhakti-gita-script";
const LABEL: Record<Lang, string> = { en: "Shloka script", hi: "श्लोक की लिपि", bn: "শ্লোকের লিপি" };
const OPTS: { id: Script; label: string; title: string }[] = [
  { id: "deva", label: "देवनागरी", title: "Devanagari" },
  { id: "beng", label: "বাংলা", title: "Bengali letters" },
  { id: "latn", label: "English", title: "English (Roman) letters" },
];
export const defaultScript = (lang: Lang): Script => (lang === "hi" ? "deva" : lang === "bn" ? "beng" : "latn");

/** Script switch for Sanskrit shlokas; the choice is kept on this device and applies across the Gita and the home page. */
export default function GitaScriptToggle({ lang }: { lang: Lang }) {
  const [script, setScript] = useState<Script>(defaultScript(lang));
  useEffect(() => {
    try {
      const v = localStorage.getItem(KEY) as Script | null;
      if (v && OPTS.some((o) => o.id === v)) setScript(v);
    } catch {}
  }, []);
  const pick = (v: Script) => {
    setScript(v);
    document.documentElement.dataset.gs = v;
    try { localStorage.setItem(KEY, v); } catch {}
  };
  return (
    <div className="gs-tools">
      <span className="gs-tools-l">{LABEL[lang]}</span>
      <div className="cn-seg" role="radiogroup" aria-label={LABEL[lang]}>
        {OPTS.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={script === o.id} title={o.title} className={script === o.id ? "on" : ""} onClick={() => pick(o.id)}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}
