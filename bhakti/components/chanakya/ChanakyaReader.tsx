"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import type { ChanakyaVerse } from "@/lib/chanakya";
import { ct } from "@/lib/i18n-chanakya";
import { GitaAudioNote, GitaPlay } from "@/components/gita/GitaAudio";

type Script = "deva" | "beng" | "latn";
const SCRIPTS: { id: Script; label: string }[] = [{ id: "deva", label: "देवनागरी" }, { id: "beng", label: "বাংলা" }, { id: "latn", label: "Roman" }];
const SIZES = [0.9, 1, 1.15, 1.3];

/** Verse-by-verse reader: Sanskrit in the chosen script, meaning in the page language, era notes where needed. */
export default function ChanakyaReader({ lang, chapter, verses }: { lang: Lang; chapter: number; verses: ChanakyaVerse[] }) {
  const s = ct(lang);
  const [script, setScript] = useState<Script>(lang === "bn" ? "beng" : "deva");
  const [size, setSize] = useState(1);
  useEffect(() => {
    try {
      const v = localStorage.getItem("bhakti-chanakya-script") as Script | null;
      if (v && SCRIPTS.some((x) => x.id === v)) setScript(v);
      const z = Number(localStorage.getItem("bhakti-chanakya-size"));
      if (SIZES.includes(z)) setSize(z);
    } catch {}
  }, []);
  const pick = (v: Script) => { setScript(v); try { localStorage.setItem("bhakti-chanakya-script", v); } catch {} };
  const zoom = (d: number) => {
    const i = Math.min(SIZES.length - 1, Math.max(0, SIZES.indexOf(size) + d));
    setSize(SIZES[i]);
    try { localStorage.setItem("bhakti-chanakya-size", String(SIZES[i])); } catch {}
  };

  const refs = verses.map((v) => `${chapter}.${v.n}`);
  return (
    <div className="cn-reader" style={{ ["--cn-z" as string]: size }}>
      <div className="cn-tools" role="toolbar">
        <div className="cn-seg" role="radiogroup" aria-label={s.script}>
          {SCRIPTS.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={script === x.id} className={script === x.id ? "on" : ""} onClick={() => pick(x.id)}>{x.label}</button>
          ))}
        </div>
        <div className="cn-size" aria-label={s.size}>
          <button type="button" onClick={() => zoom(-1)} disabled={size === SIZES[0]} aria-label="−">A−</button>
          <button type="button" onClick={() => zoom(1)} disabled={size === SIZES[SIZES.length - 1]} aria-label="+">A+</button>
        </div>
      </div>
      <GitaAudioNote lang={lang} book="chanakya" />
      <ol className="cn-verses">
        {verses.map((v) => (
          <li key={v.n} id={`v${v.n}`} className={`cn-verse${v.era ? " cn-era" : ""}`}>
            <a href={`#v${v.n}`} className="cn-num" aria-label={`${chapter}.${v.n}`}>{chapter}.{v.n}</a>
            <GitaPlay lang={lang} vref={`${chapter}.${v.n}`} queue={refs} book="chanakya" />
            <p className={`cn-sa cn-${script}`} lang={script === "latn" ? "sa-Latn" : script === "beng" ? "sa-Beng" : "sa"}>
              {(script === "deva" ? v.sa : v[script]).split("\n").map((l: string, i: number) => <span key={i}>{l}</span>)}
            </p>
            <p className="cn-mean" lang={lang}>{v[lang]}</p>
            {v.era && <p className="cn-note"><b>{s.eraBadge}</b> {s.era}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}
