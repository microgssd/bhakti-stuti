"use client";
import Link from "next/link";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { booksT } from "@/lib/i18n-books";

export type BookCardData = {
  slug: string; title: string; cover: string | null;
  editions: { code: string; name: string }[];
  badge: { kind: "web" | "app" | "member" | "admin"; text: string };
  note: string; canDownload: boolean;
};

/** One book in "My books": where it came from, a language switch, Read and Download. Access was checked on the server. */
export default function BookCard({ b, lang, initial }: { b: BookCardData; lang: Lang; initial: string }) {
  const s = booksT(lang);
  const [ed, setEd] = useState(initial);
  return (
    <article className="mb-card">
      {b.cover ? <img className="mb-cover" src={b.cover} alt="" loading="lazy" /> : <div className="mb-cover mb-cover-none" aria-hidden="true">ॐ</div>}
      <div className="mb-body">
        <span className={`mb-chip mb-${b.badge.kind}`}>{b.badge.text}</span>
        <h3 className="mb-title">{b.title}</h3>
        {b.editions.length > 1 && (
          <div className="cn-seg mb-ed" role="radiogroup" aria-label={b.title}>
            {b.editions.map((e) => (
              <button key={e.code} type="button" role="radio" aria-checked={ed === e.code} className={ed === e.code ? "on" : ""} onClick={() => setEd(e.code)}>{e.name}</button>
            ))}
          </div>
        )}
        <div className="mb-acts">
          <Link className="btn solid" href={`/${lang}/my-pdfs/read/${b.slug}?ed=${ed}`}>📖 {s.read}</Link>
          {b.canDownload && <a className="btn" href={`/api/books/file?slug=${b.slug}&lang=${ed}&mode=download`}>↓ {s.download}</a>}
        </div>
        <p className="mb-note mono">{b.note}</p>
      </div>
    </article>
  );
}
