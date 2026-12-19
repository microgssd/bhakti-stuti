import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { gitaChapters, istDayNumber, kandas, nameIn, parvas } from "@/lib/content";
import { CHANAKYA, CHANAKYA_TOTAL } from "@/lib/chanakya";

const T = {
  en: { title: "Granth", sub: "Four great texts, verse by verse, in your language.", all: "All scriptures", chOfDay: "Chapter of the day",
    gita: "Bhagavad Gita", ram: "Ramayana", mbh: "Mahabharata", cn: "Chanakya Niti", isNew: "New",
    gitaMeta: (c: string, v: string) => `${c} chapters · ${v} verses`, ramMeta: (k: string) => `${k} kandas · Valmiki, Tulsidas, Krittibas`,
    mbhMeta: (p: string, s: string) => `${p} parvas · ${s} sections`, cnMeta: (c: string, v: string) => `${c} chapters · ${v} verses of practical wisdom`, read: "Read" },
  hi: { title: "ग्रंथ", sub: "चार महान ग्रंथ, श्लोक दर श्लोक, आपकी भाषा में।", all: "सभी ग्रंथ", chOfDay: "आज का अध्याय",
    gita: "भगवद्गीता", ram: "रामायण", mbh: "महाभारत", cn: "चाणक्य नीति", isNew: "नया",
    gitaMeta: (c: string, v: string) => `${c} अध्याय · ${v} श्लोक`, ramMeta: (k: string) => `${k} कांड · वाल्मीकि, तुलसीदास, कृत्तिवास`,
    mbhMeta: (p: string, s: string) => `${p} पर्व · ${s} अध्याय`, cnMeta: (c: string, v: string) => `${c} अध्याय · व्यावहारिक ज्ञान के ${v} श्लोक`, read: "पढ़ें" },
  bn: { title: "গ্রন্থ", sub: "চারটি মহাগ্রন্থ, শ্লোক ধরে ধরে, আপনার ভাষায়।", all: "সব গ্রন্থ", chOfDay: "আজকের অধ্যায়",
    gita: "ভগবদ্গীতা", ram: "রামায়ণ", mbh: "মহাভারত", cn: "চাণক্য নীতি", isNew: "নতুন",
    gitaMeta: (c: string, v: string) => `${c}টি অধ্যায় · ${v}টি শ্লোক`, ramMeta: (k: string) => `${k}টি কাণ্ড · বাল্মীকি, তুলসীদাস, কৃত্তিবাস`,
    mbhMeta: (p: string, s: string) => `${p}টি পর্ব · ${s}টি অধ্যায়`, cnMeta: (c: string, v: string) => `${c}টি অধ্যায় · ব্যবহারিক জ্ঞানের ${v}টি শ্লোক`, read: "পড়ুন" },
};

const fmt = (n: number, lang: Lang) => {
  const s = n.toLocaleString("en-IN");
  return lang === "bn" ? s.replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]) : s;
};

function Chakra() {
  return (
    <svg className="gb-chakra" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="92" /><circle cx="100" cy="100" r="70" className="soft" /><circle cx="100" cy="100" r="16" />
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i * Math.PI) / 12;
        return <line key={i} x1={100 + 16 * Math.cos(a)} y1={100 + 16 * Math.sin(a)} x2={100 + 70 * Math.cos(a)} y2={100 + 70 * Math.sin(a)} className="soft" />;
      })}
      {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30} 100 100)`} d="M100 8 Q106 18 100 26 Q94 18 100 8" />)}
    </svg>
  );
}

/** Home page "Granth" section: Gita (chapter of the day) + Ramayana, Mahabharata and Chanakya Niti tiles. */
export default function GranthBento({ lang }: { lang: Lang }) {
  const s = T[lang];
  const chapters = gitaChapters();
  const ch = chapters[istDayNumber() % chapters.length];
  const totalVerses = chapters.reduce((a, c) => a + c.verses, 0);
  const ks = kandas(), ps = parvas();
  const sections = ps.reduce((a, p) => a + (p as { sections: number }).sections, 0);
  return (
    <section className="gb" aria-labelledby="gb-h">
      <div className="gb-head">
        <div>
          <h2 id="gb-h">{s.title}</h2>
          <p>{s.sub}</p>
        </div>
      </div>
      <div className="gb-grid">
        <Link href={`/${lang}/gita/${ch.n}`} className="gb-tile gb-gita">
          <Chakra />
          <span className="gb-pill">{s.chOfDay} · {fmt(ch.n, lang)}</span>
          <span className="gb-sa" lang="sa">{ch.sa}</span>
          <span className="gb-chname">{lang === "en" ? `${ch.translit} · ${ch.en}` : nameIn(ch, lang)}</span>
          <span className="gb-foot">
            <b>{s.gita}</b>
            <small>{s.gitaMeta(fmt(chapters.length, lang), fmt(totalVerses, lang))}</small>
          </span>
          <span className="gb-go" aria-hidden="true">→</span>
        </Link>
        <Link href={`/${lang}/ramayana`} className="gb-tile gb-img gb-ram">
          <img src="/img/ramayana/sundara/001.svg" alt="" loading="lazy" />
          <span className="gb-foot"><b>{s.ram}</b><small>{s.ramMeta(fmt(ks.length, lang))}</small></span>
          <span className="gb-go" aria-hidden="true">→</span>
        </Link>
        <Link href={`/${lang}/mahabharata`} className="gb-tile gb-img gb-mbh">
          <img src="/img/mahabharata/bhishma/001.svg" alt="" loading="lazy" />
          <span className="gb-foot"><b>{s.mbh}</b><small>{s.mbhMeta(fmt(ps.length, lang), fmt(sections, lang))}</small></span>
          <span className="gb-go" aria-hidden="true">→</span>
        </Link>
        <Link href={`/${lang}/chanakya`} className="gb-tile gb-img gb-cn">
          <img src="/img/chanakya/chanakya-900.webp" alt="" loading="lazy" />
          <span className="gb-pill">{s.isNew}</span>
          <span className="gb-foot"><b>{s.cn}</b><small>{s.cnMeta(fmt(CHANAKYA.length, lang), fmt(CHANAKYA_TOTAL, lang))}</small></span>
          <span className="gb-go" aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
