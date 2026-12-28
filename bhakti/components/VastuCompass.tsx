"use client";
import { useState } from "react";
import InlineShree from "./InlineShree";
import type { Lang } from "@/lib/i18n";

type L3 = Record<Lang, string>;
type Dir = { code: string; sa: string; name: L3; element: L3; room: L3; text: L3 };
const ORDER = ["NW", "N", "NE", "W", "C", "E", "SW", "S", "SE"];
/** Direction in the reader's language, with the Vastu name under it (in their script). */
const DIR: Record<string, { en: [string, string]; hi: [string, string]; bn: [string, string] }> = {
  NW: { en: ["North-West", "Vayavya"], hi: ["उत्तर-पश्चिम", "वायव्य"], bn: ["উত্তর-পশ্চিম", "বায়ব্য"] },
  N: { en: ["North", "Uttara"], hi: ["उत्तर", "कुबेर"], bn: ["উত্তর", "কুবের"] },
  NE: { en: ["North-East", "Ishanya"], hi: ["उत्तर-पूर्व", "ईशान"], bn: ["উত্তর-পূর্ব", "ঈশান"] },
  W: { en: ["West", "Paschima"], hi: ["पश्चिम", "वरुण"], bn: ["পশ্চিম", "বরুণ"] },
  C: { en: ["Centre", "Brahmasthana"], hi: ["केंद्र", "ब्रह्मस्थान"], bn: ["কেন্দ্র", "ব্রহ্মস্থান"] },
  E: { en: ["East", "Purva"], hi: ["पूर्व", "इंद्र / सूर्य"], bn: ["পূর্ব", "ইন্দ্র / সূর্য"] },
  SW: { en: ["South-West", "Nairritya"], hi: ["दक्षिण-पश्चिम", "नैऋत्य"], bn: ["দক্ষিণ-পশ্চিম", "নৈঋত"] },
  S: { en: ["South", "Dakshina"], hi: ["दक्षिण", "यम"], bn: ["দক্ষিণ", "যম"] },
  SE: { en: ["South-East", "Agneya"], hi: ["दक्षिण-पूर्व", "आग्नेय"], bn: ["দক্ষিণ-পূর্ব", "অগ্নি"] },
};

export default function VastuCompass({ lang, dirs, askLabel, north }: { lang: Lang; dirs: Dir[]; askLabel: string; north: string }) {
  const [sel, setSel] = useState("NE");
  const byCode = Object.fromEntries(dirs.map((d) => [d.code, d]));
  const s = byCode[sel];
  const askQ = lang === "en" ? `What does Vastu say about the ${s.name.en} of a home?` : lang === "hi" ? `घर की ${s.name.hi} दिशा के बारे में वास्तु क्या कहता है?` : `বাড়ির ${s.name.bn} দিক নিয়ে বাস্তু কী বলে?`;
  return (
    <div className="split">
      <section aria-label="Direction map">
        <div className="mono" style={{ textAlign: "center", marginBottom: 8, color: "#c4211a" }}>{north} ↑</div>
        <div className="compass">
          {ORDER.map((code) => {
            const d = byCode[code];
            return (
              <button key={code} id={code} aria-pressed={code === sel} onClick={() => setSel(code)}>
                <span className="code">{code === "C" ? "·" : code}</span>
                <span className="dir">{DIR[code][lang][0]}</span>
                <span className="sa" lang={lang === "bn" ? "bn" : lang === "hi" ? "hi" : "en"}>{DIR[code][lang][1]}</span>
                <span className="room">{d.room[lang]}</span>
              </button>
            );
          })}
        </div>
      </section>
      <section style={{ background: "#0e0e0e", color: "#f2f0ea", padding: 32, display: "flex", flexDirection: "column", gap: 14 }} aria-live="polite">
        <span className="mono" style={{ color: "#ff5a4f", textTransform: "uppercase" }}>{s.name[lang]} · {s.element[lang]}</span>
        <h2 style={{ margin: 0, fontSize: 36, fontWeight: 900, letterSpacing: "-0.02em" }}>{s.room[lang]}</h2>
        <p style={{ margin: 0, fontSize: 18, lineHeight: 1.65 }}>{s.text[lang]}</p>
        <div style={{ marginTop: "auto" }}><InlineShree key={sel} lang={lang} question={askQ} label={askLabel} refs={[`VASTU ${sel}`]} dark /></div>
      </section>
    </div>
  );
}
