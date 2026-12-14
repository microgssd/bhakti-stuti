"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LANGS, LANG_LABEL, t, type Lang } from "@/lib/i18n";
import AccountMenu from "./AccountMenu";
import ThemeToggle from "./ThemeToggle";
import { qt } from "@/lib/i18n-quiz";
import { kt } from "@/lib/i18n-katha";

export function rememberLang(l: Lang) {
  document.cookie = `lang=${l};path=/;max-age=31536000;samesite=lax`;
  try { localStorage.setItem("bhakti-lang", l); } catch {}
}

export default function SiteHeader({ lang }: { lang: Lang }) {
  const path = usePathname() || `/${lang}`;
  const rest = path.split("/").slice(2).join("/");
  const d = t(lang);
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const items: [string, string][] = [
    ["gita", d.nav.gita], ["ramayana", d.nav.ramayana], ["mahabharata", d.nav.mahabharata],
    ["path", d.nav.chalisa], ["bhajan", d.nav.bhajan], ["calendar", d.nav.calendar], ["vidhi", d.nav.vidhi], ["vrat", d.nav.vrat], ["vastu", d.nav.vastu], ["katha", kt(lang).nav], ["pariksha", qt(lang).nav], ["shop", d.nav.shop],
  ];
  return (
    <header className="site-header">
      <div className="wrap">
        <Link href={`/${lang}`} className="brand" aria-label="Bhakti-Stuti home">BHAKTI-STUTI<span className="deva">भक्ति-स्तुति</span></Link>
        <ThemeToggle lang={lang} />
        <button className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((o) => !o)}>
          {open ? d.nav.close : d.nav.menu}
        </button>
        <div id="site-nav" className={`nav-panel ${open ? "open" : ""}`}>
          <nav className="site-nav" aria-label="Main">
            {items.map(([slug, label]) => (
              <Link key={slug} href={`/${lang}/${slug}`} className={rest.startsWith(slug) ? "active" : undefined}>{label}</Link>
            ))}
            <Link href={`/${lang}/ask`} className="ai">{d.nav.ask}</Link>
          </nav>
          <AccountMenu lang={lang} />
          <div className="lang-switch" aria-label="Language">
            {LANGS.map((l) => (
              <a key={l} href={`/${l}${rest ? "/" + rest : ""}`} aria-current={l === lang} lang={l} onClick={() => rememberLang(l)}>{LANG_LABEL[l]}</a>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
