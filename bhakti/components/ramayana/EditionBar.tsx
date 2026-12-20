import Link from "next/link";
import { RAM_EDITIONS, type RamEdition } from "@/lib/content";
import { ramT } from "@/lib/i18n-ramayana";
import type { Lang } from "@/lib/i18n";

/** "Read in: English · संस्कृत · हिंदी · মানস · বাংলা" — links keep the reader in the same place where the editions line up. */
export default function EditionBar({ lang, current, links }: { lang: Lang; current: RamEdition; links: Partial<Record<RamEdition, string>> }) {
  const r = ramT(lang);
  return (
    <nav className="edition-bar" aria-label={r.readIn}>
      <span className="label">{r.readIn}</span>
      <div>
        {RAM_EDITIONS.map((e) => {
          const href = links[e];
          const lang_ = e === "sa" ? "sa" : e === "manas" ? "hi" : e === "kb" ? "bn" : "en";
          if (e === current) return <span key={e} className="btn solid" aria-current="page" lang={lang_}>{r.editions[e]}</span>;
          if (!href) return <span key={e} className="btn disabled" aria-disabled="true" title={e === "en" ? r.notGriffith : r.soon} lang={lang_}>{r.editions[e]} <small>· {e === "en" ? r.notGriffith : r.soon}</small></span>;
          return <Link key={e} className="btn" href={href} lang={lang_} title={r.editionNotes[e]}>{r.editions[e]}</Link>;
        })}
      </div>
      <p className="muted edition-note">{r.editionNotes[current]}</p>
    </nav>
  );
}
