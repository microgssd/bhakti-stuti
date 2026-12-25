"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { MENU, MENU_ICON, type MenuIcon } from "@/lib/i18n-menu";
import type { Found } from "@/lib/find";

const T = {
  en: { menu: "Menu", close: "Close menu", search: "Search verses, history, puja", clear: "Clear", ask: "Ask Shree AI", verses: "Verses", none: "Nothing found by that name.", learn: "Learn the app", learnSub: "Short videos and easy steps", askThis: "Ask Shree AI:", failed: "Search did not work. Please try again." },
  hi: { menu: "मेनू", close: "मेनू बंद करें", search: "श्लोक, कथा, पूजा खोजें", clear: "मिटाएँ", ask: "श्री AI से पूछें", verses: "श्लोक", none: "इस नाम से कुछ नहीं मिला।", learn: "ऐप सीखिए", learnSub: "छोटे वीडियो और आसान चरण", askThis: "श्री AI से पूछें:", failed: "खोज नहीं हो पाई। फिर कोशिश करें।" },
  bn: { menu: "মেনু", close: "মেনু বন্ধ করুন", search: "শ্লোক, ইতিহাস, পূজা খুঁজুন", clear: "মুছুন", ask: "শ্রী AI-কে জিজ্ঞাসা করুন", verses: "শ্লোক", none: "এই নামে কিছু পাওয়া যায়নি।", learn: "অ্যাপ শিখুন", learnSub: "ছোট ভিডিও আর সহজ ধাপ", askThis: "শ্রী AI-কে জিজ্ঞাসা করুন:", failed: "খোঁজা গেল না। আবার চেষ্টা করুন।" },
} as const;

const Ico = ({ d, w = 1.7 }: { d: string; w?: number }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const Menu = ({ name }: { name: MenuIcon }) => <Ico d={MENU_ICON[name]} />;
const Star = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z" /></svg>;

/** Phones and tablets: the menu slides up from the bottom, with a search box and every page one tap away. */
export default function MenuSheet({ lang, isOn, onClose, foot }: { lang: Lang; isOn: (slug: string) => boolean; onClose: () => void; foot: React.ReactNode }) {
  const d = T[lang];
  const [q, setQ] = useState("");
  const [res, setRes] = useState<{ q: string; items: Found[]; verses: Found[]; failed?: boolean } | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const from = useRef<number | null>(null);
  const [pull, setPull] = useState(0);
  const term = q.trim();

  // Focus stays in the sheet, and goes back to the Menu button afterwards.
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !panel.current) return;
      const f = [...panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, select")].filter((x) => x.offsetParent);
      if (!f.length) return;
      const at = document.activeElement;
      if (e.shiftKey && (at === f[0] || at === panel.current)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && at === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    };
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("keydown", key); back?.focus?.({ preventScroll: true }); };
  }, []);

  useEffect(() => {
    if (term.length < 2) { setRes(null); return; }
    const ac = new AbortController();
    const wait = setTimeout(() => {
      fetch(`/api/find?lang=${lang}&q=${encodeURIComponent(term)}`, { signal: ac.signal })
        .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
        .then((j) => setRes({ q: term, items: j.items ?? [], verses: j.verses ?? [] }))
        .catch(() => { if (!ac.signal.aborted) setRes({ q: term, items: [], verses: [], failed: true }); });
    }, 220);
    return () => { clearTimeout(wait); ac.abort(); };
  }, [term, lang]);

  const Row = ({ f }: { f: Found }) => (
    <Link href={`/${lang}${f.href}`} className="ms-row" onClick={onClose}><i><Menu name={f.icon} /></i><span><b>{f.title}</b><small>{f.sub}</small></span></Link>
  );

  return (
    <div className="ms" id="sh-sheet">
      <button type="button" className="ms-dim" onClick={onClose} aria-label={d.close} tabIndex={-1} />
      <div className="ms-panel" role="dialog" aria-modal="true" aria-label={d.menu} ref={panel} tabIndex={-1} style={pull ? { transform: `translateY(${pull}px)`, transition: "none" } : undefined}>
        <div className="ms-grab" aria-hidden="true"
          onPointerDown={(e) => { from.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => { if (from.current !== null) setPull(Math.max(0, e.clientY - from.current)); }}
          onPointerUp={() => { from.current = null; if (pull > 90) onClose(); else setPull(0); }}
          onPointerCancel={() => { from.current = null; setPull(0); }}><i /></div>
        <form className="ms-top" role="search" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement)?.blur(); }}>
          <label><Ico d="M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 1 0 0-13M16 16l4.5 4.5" w={2} />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={d.search} aria-label={d.search} autoComplete="off" enterKeyHint="search" maxLength={80} />
          </label>
          <button type="button" onClick={onClose} aria-label={d.close}><Ico d="M6 6l12 12M18 6L6 18" w={2} /></button>
        </form>
        <div className="ms-body">
          {term.length >= 2 ? (
            <div aria-live="polite" aria-busy={res?.q !== term}>
              {res?.items.map((f) => <Row key={f.href + f.title} f={f} />)}
              {!!res?.verses.length && <><h3>{d.verses}</h3>{res.verses.map((f) => <Row key={f.href} f={f} />)}</>}
              {res && !res.items.length && !res.verses.length && <p className="ms-none">{res.failed ? d.failed : d.none}</p>}
              <Link href={`/${lang}/ask?q=${encodeURIComponent(term)}`} className="ms-row ms-askq" onClick={onClose}><i><Star /></i><span><small>{d.askThis}</small><b>{term}</b></span></Link>
            </div>
          ) : (
            <>
              <Link href={`/${lang}/learn`} className="ms-learn" aria-current={isOn("learn") ? "page" : undefined} onClick={onClose}>
                <i aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></i><span><b>{d.learn}</b><small>{d.learnSub}</small></span>
              </Link>
              {MENU.map((g, k) => (
                <section key={g.id}>
                  <h3>{g.label[lang]}</h3>
                  <div className="ms-grid">
                    {g.items.filter((i) => i.slug !== "learn").map((i) => (
                      <Link key={i.slug} href={`/${lang}/${i.slug}`} className={isOn(i.slug) ? "on" : ""} aria-current={isOn(i.slug) ? "page" : undefined} onClick={onClose}>
                        <i className={`k${k}`}><Menu name={i.icon} /></i><span>{i.label[lang]}</span>
                      </Link>
                    ))}
                  </div>
                </section>
              ))}
              <Link href={`/${lang}/ask`} className="ms-ai" onClick={onClose}><Star />{d.ask}</Link>
              <div className="ms-foot">{foot}</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
