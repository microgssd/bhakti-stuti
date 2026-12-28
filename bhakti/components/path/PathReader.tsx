"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import type { PathSection, Script } from "@/lib/path-texts";

const KEY = "bhakti-stotra-script"; // shared with the stotra cards on vrat pages
const SIZE_KEY = "bhakti-path-size";
const SCRIPTS: [Script, string][] = [["deva", "देवनागरी"], ["beng", "বাংলা হরফ"], ["latn", "English letters"]];
const def = (l: Lang): Script => (l === "hi" ? "deva" : l === "bn" ? "beng" : "latn");
const textLang: Record<Script, string> = { deva: "hi", beng: "bn", latn: "hi-Latn" };

/** The full text with a script switch and text size; the choice is remembered. */
export default function PathReader({ lang, sections, labels, sanskrit, ui }: {
  lang: Lang; sections: PathSection[]; labels: Record<string, string>; sanskrit: boolean; ui: { script: string; size: string };
}) {
  const [script, setScript] = useState<Script>(def(lang));
  const [size, setSize] = useState(1);
  useEffect(() => {
    try {
      const v = localStorage.getItem(KEY); if (v === "deva" || v === "beng" || v === "latn") setScript(v);
      const z = Number(localStorage.getItem(SIZE_KEY)); if (z >= 0.85 && z <= 1.5) setSize(z);
    } catch {}
  }, []);
  const pick = (v: Script) => { setScript(v); try { localStorage.setItem(KEY, v); } catch {} };
  const zoom = (d: number) => { const z = Math.min(1.5, Math.max(0.85, Math.round((size + d) * 100) / 100)); setSize(z); try { localStorage.setItem(SIZE_KEY, String(z)); } catch {} };
  let n = 0; // chaupai numbering, as printed
  return (
    <div className="path-reader">
      <div className="path-tools">
        <div className="st-scripts" role="tablist" aria-label={ui.script}>
          {SCRIPTS.map(([k, label]) => (
            <button key={k} role="tab" aria-selected={k === script} className={k === script ? "on" : ""} onClick={() => pick(k)}>{label}</button>
          ))}
        </div>
        <div className="path-size" role="group" aria-label={ui.size}>
          <button onClick={() => zoom(-0.1)} aria-label={`${ui.size} −`}>A−</button>
          <button onClick={() => zoom(0.1)} aria-label={`${ui.size} +`}>A+</button>
        </div>
      </div>
      <div className={`path-text st-${script}`} lang={sanskrit && script === "deva" ? "sa" : textLang[script]} style={{ fontSize: `${size}em` }}>
        {sections.map((s, si) => {
          const lines = s[script];
          const label = labels[s.kind];
          return (
            <section key={si} className={`path-sec ps-${s.kind}`}>
              {label && <p className="path-label">{label}</p>}
              {lines.map((line, i) => {
                const end = /॥\s*$/.test(s.deva[i]);
                if (s.kind === "chaupai" && end) n++;
                return (
                  <p key={i} className={end ? "verse-end" : ""}>
                    {line.replace(/ ([।॥])/g, "\u00a0$1")}
                    {s.kind === "chaupai" && end && <span className="path-num">{n.toLocaleString(lang === "en" ? "en-IN" : `${lang}-IN`)}</span>}
                  </p>
                );
              })}
            </section>
          );
        })}
      </div>
    </div>
  );
}
