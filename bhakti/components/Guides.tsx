import Link from "next/link";
import { num, type Lang } from "@/lib/i18n";
import guides from "@/data/guides.json";
import type { TutCard } from "@/lib/tutorials";

/* The how-to page while videos are for the app only (`youtube` in lib/switches.ts): real pictures of the app, one for each
 * step, with the place to touch marked. Pictures: public/img/guide/<topic>-<language>-<step>.webp, words: data/guides.json. */

const G = guides as unknown as Record<string, Record<Lang, [string, string][]>>;
const T: Record<Lang, { h: string; s: string; mark: string; vh: string; vs: string; dl: string; swipe: string; fq: string; fa: string }> = {
  en: { h: "How to use the app", s: "Choose what you want to do, then follow the pictures.", mark: "The red ring shows where to tap. A red arrow means swipe.", vh: "Prefer to watch?", vs: "The videos are in the app, under Learn the app.", dl: "Download for Android", swipe: "Slide to see every step", fq: "Didn’t find your answer?", fa: "Ask Shree AI" },
  hi: { h: "ऐप कैसे चलाएँ", s: "जो करना है, उसे चुनिए और चित्र देखते हुए आगे बढ़िए।", mark: "लाल गोला बताता है कि कहाँ छूना है। लाल तीर का मतलब है, सरकाना है।", vh: "वीडियो देखना चाहेंगे?", vs: "वीडियो ऐप में हैं, ‘ऐप सीखिए’ में।", dl: "Android के लिए डाउनलोड करें", swipe: "सभी चरण देखने के लिए सरकाइए", fq: "उत्तर नहीं मिला?", fa: "श्री AI से पूछिए" },
  bn: { h: "অ্যাপ কীভাবে চালাবেন", s: "যা করতে চান, বেছে নিন, তারপর ছবি দেখে এগিয়ে যান।", mark: "লাল গোল দাগ দেখায় কোথায় ছুঁতে হবে। লাল তির মানে পাতা সরাতে হবে।", vh: "ভিডিও দেখতে চান?", vs: "ভিডিওগুলি অ্যাপে আছে, ‘অ্যাপ শিখুন’-এ।", dl: "Android-এর জন্য ডাউনলোড করুন", swipe: "সব ধাপ দেখতে সরান", fq: "উত্তর পেলেন না?", fa: "শ্রী AI-কে জিজ্ঞাসা করুন" },
};

export default function Guides({ lang, cards, download, external }: { lang: Lang; cards: TutCard[]; download: string; external: boolean }) {
  const t = T[lang];
  const list = cards.filter((c) => G[c.id] || (c.grp === "how" && c.steps.length > 0));
  return (
    <div className="tu gd" data-lang={lang}>
      <div className="tu-ph"><div className="wrap">
        <h1>{t.h}</h1>
        <p className="tu-sub">{t.s}</p>
        <nav className="gd-nav" aria-label={t.h}>{list.map((c) => <a key={c.id} href={`#${c.id}`}>{c.title}</a>)}</nav>
        <p className="gd-mark"><i aria-hidden="true" />{t.mark}</p>
        {list.map((c) => {
          const g = G[c.id]?.[lang];
          return (
            <section key={c.id} id={c.id} className="gd-topic" aria-labelledby={`g-${c.id}`}>
              <h2 id={`g-${c.id}`}>{c.title}</h2>
              <p>{c.about}</p>
              {g ? (
                <>
                  <ol className="gd-row" tabIndex={0} aria-label={`${c.title}. ${t.swipe}`}>
                    {g.map(([head, line], i) => (
                      <li key={i}>
                        <img src={`/img/guide/${c.id}-${lang}-${i + 1}.webp`} alt="" width={400} height={867} loading="lazy" decoding="async" />
                        <div><span className="gd-n" aria-hidden="true">{num(i + 1, lang)}</span><b>{head}</b><span>{line}</span></div>
                      </li>
                    ))}
                  </ol>
                </>
              ) : (
                <ol className="gd-plain">{c.steps.map((s) => <li key={s}>{s}</li>)}</ol>
              )}
            </section>
          );
        })}
      </div></div>
      <div className="tu-more gd-app"><div className="wrap">
        <h2>{t.vh}</h2>
        <p>{t.vs}</p>
        {external ? <a className="tu-dl" href={download} target="_blank" rel="noreferrer">{t.dl}</a> : <Link className="tu-dl" href={download}>{t.dl}</Link>}
        <p className="tu-ask">{t.fq} <Link href={`/${lang}/ask`}>{t.fa}</Link></p>
      </div></div>
    </div>
  );
}
