"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LANGS, LANG_LABEL, t, type Lang } from "@/lib/i18n";
import { MENU, MENU_ICON, type MenuIcon } from "@/lib/i18n-menu";
import AccountMenu from "./AccountMenu";
import ThemeToggle from "./ThemeToggle";

export function rememberLang(l: Lang) {
  document.cookie = `lang=${l};path=/;max-age=31536000;samesite=lax`;
  try { localStorage.setItem("bhakti-lang", l); } catch {}
}

function Icon({ name }: { name: MenuIcon }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={MENU_ICON[name]} />
    </svg>
  );
}

/** Temple-toran header: maroon bar, four menu groups with drop-down panels (desktop) or a full mandala sheet (phone). */
export default function SiteHeader({ lang }: { lang: Lang }) {
  const path = usePathname() || `/${lang}`;
  const rest = path.split("/").slice(2).join("/");
  const d = t(lang);
  const [sheet, setSheet] = useState(false);
  const [drop, setDrop] = useState<string | null>(null);
  const [phone, setPhone] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  const isOn = (slug: string) => rest === slug || rest.startsWith(slug + "/") || (slug === "path" && rest.startsWith("chalisa"));
  const groupOn = (id: string) => MENU.find((g) => g.id === id)!.items.some((i) => isOn(i.slug));

  useEffect(() => { setSheet(false); setDrop(null); }, [path]);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1180px)");
    const set = () => setPhone(mq.matches);
    set();
    mq.addEventListener?.("change", set);
    return () => mq.removeEventListener?.("change", set);
  }, []);
  useEffect(() => {
    const out = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) setDrop(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setDrop(null); setSheet(false); } };
    document.addEventListener("click", out);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("click", out); document.removeEventListener("keydown", esc); };
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("sh-locked", sheet);
    return () => document.documentElement.classList.remove("sh-locked");
  }, [sheet]);

  const langs = (
    <div className="sh-langs" aria-label="Language">
      {LANGS.map((l) => (
        <a key={l} href={`/${l}${rest ? "/" + rest : ""}`} aria-current={l === lang} lang={l} onClick={() => rememberLang(l)}>{LANG_LABEL[l]}</a>
      ))}
    </div>
  );

  return (
    <header className="sh" data-lang={lang}>
      <div className="sh-bar">
        <div className="sh-in">
          <Link href={`/${lang}`} className="sh-brand" aria-label="Bhakti-Stuti home">
            <span className="sh-om" aria-hidden="true">ॐ</span>
            <span className="sh-name"><b>BHAKTI-STUTI</b><span lang="hi">भक्ति-स्तुति</span></span>
          </Link>

          <nav className="sh-nav" aria-label="Main" ref={navRef} onPointerLeave={(e) => { if (e.pointerType === "mouse") setDrop(null); }}>
            {MENU.map((g) => (
              <div key={g.id} className={`sh-grp${drop === g.id ? " open" : ""}`} onPointerEnter={(e) => { if (e.pointerType === "mouse") setDrop(g.id); }}>
                <button type="button" className={`sh-top${groupOn(g.id) ? " on" : ""}`} aria-expanded={drop === g.id}
                  onClick={() => setDrop((o) => (o === g.id ? null : g.id))}>
                  {g.label[lang]}<span className="sh-cv" aria-hidden="true">▾</span>
                </button>
                <div className="sh-drop" hidden={drop !== g.id}>
                  <div className="sh-dl">
                    <h3>{g.label[lang]}</h3>
                    <p>{g.blurb[lang]}</p>
                    <div className="sh-orn" aria-hidden="true">◆ ◆ ◆</div>
                  </div>
                  <div className="sh-grid">
                    {g.items.map((i) => (
                      <Link key={i.slug} href={`/${lang}/${i.slug}`} className={`sh-it${isOn(i.slug) ? " on" : ""}`} aria-current={isOn(i.slug) ? "page" : undefined}>
                        <span className="sh-ic"><Icon name={i.icon} /></span>
                        <span><b>{i.label[lang]}</b><small>{i.sub[lang]}</small></span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ))}
            <Link href={`/${lang}/ask`} className={`sh-ai${isOn("ask") ? " on" : ""}`}><span aria-hidden="true">✦</span> {d.nav.ask}</Link>
          </nav>

          <div className="sh-right">
            {langs}
            {!phone && <AccountMenu lang={lang} />}
            <ThemeToggle lang={lang} />
            <button type="button" className="sh-menu" aria-expanded={sheet} aria-controls="sh-sheet" onClick={() => setSheet((o) => !o)}>
              {sheet ? d.nav.close : d.nav.menu}
            </button>
          </div>
        </div>
        <div className="sh-edge" aria-hidden="true" />
      </div>

      {sheet && (
        <div className="sh-sheet" id="sh-sheet">
          <svg className="sh-mand" viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="96" /><circle cx="100" cy="100" r="72" /><circle cx="100" cy="100" r="44" />
            {Array.from({ length: 16 }, (_, i) => <path key={i} transform={`rotate(${i * 22.5} 100 100)`} d="M100 4 Q112 40 100 56 Q88 40 100 4" />)}
          </svg>
          <div className="sh-sheet-in">
            <Link href={`/${lang}/ask`} className="sh-aipill"><span aria-hidden="true">✦</span> {d.nav.ask}</Link>
            {MENU.map((g) => (
              <section key={g.id}>
                <h3 className="sh-gh">{g.label[lang]}</h3>
                <div className="sh-tiles">
                  {g.items.map((i) => (
                    <Link key={i.slug} href={`/${lang}/${i.slug}`} className={`sh-tl${isOn(i.slug) ? " on" : ""}`} aria-current={isOn(i.slug) ? "page" : undefined}>
                      <Icon name={i.icon} />{i.label[lang]}
                    </Link>
                  ))}
                </div>
              </section>
            ))}
            <div className="sh-foot">{langs}{phone && <AccountMenu lang={lang} />}</div>
          </div>
        </div>
      )}
    </header>
  );
}
