"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import HinduIcon from "@/components/icons/HinduIcon";
import VidhiArt, { type Tone } from "@/components/icons/VidhiArt";

export type Card = { slug: string; name: string; cat: string; blurb: string; art: { main: string; left: string; right: string; tone: Tone }; next?: string; mins: number; region: string; words: string };
type Cat = { id: string; icon: string; name: string; blurb: string };

/** The vidhi list: category chips and a search box, filtering in the browser. */
export default function VidhiBrowser({ lang, cards, cats, t }: { lang: string; cards: Card[]; cats: Cat[]; t: { all: string; search: string; noMatch: string; next: string; mins: string } }) {
  const [cat, setCat] = useState<string>("all");
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return cards.filter((c) => (cat === "all" || c.cat === cat) && (!s || c.words.includes(s)));
  }, [cards, cat, q]);
  return (
    <>
      <div className="vidhi-tools">
        <input className="vidhi-search" type="search" placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t.search} />
        <div className="chips" role="tablist">
          <button type="button" role="tab" aria-selected={cat === "all"} className={cat === "all" ? "on" : ""} onClick={() => setCat("all")}>{t.all}</button>
          {cats.map((c) => (
            <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} className={cat === c.id ? "on" : ""} onClick={() => setCat(c.id)}>
              <HinduIcon name={c.icon} size={18} /> {c.name}
            </button>
          ))}
        </div>
      </div>
      {cats.filter((c) => cat === "all" || c.id === cat).map((c) => {
        const list = shown.filter((x) => x.cat === c.id);
        if (!list.length) return null;
        return (
          <section key={c.id} className="vidhi-cat">
            <h2><HinduIcon name={c.icon} size={30} /> {c.name}</h2>
            <p className="muted">{c.blurb}</p>
            <div className="vidhi-grid">
              {list.map((v) => (
                <Link key={v.slug} href={`/${lang}/vidhi/${v.slug}`} className="vidhi-card">
                  <VidhiArt main={v.art.main} left={v.art.left} right={v.art.right} tone={v.art.tone} height={118} />
                  <div className="vc-body">
                    <b>{v.name}</b>
                    <span className="vc-blurb">{v.blurb}</span>
                    <span className="vc-meta">{v.next ? `${t.next}: ${v.next} · ` : ""}{v.mins} {t.mins} · {v.region}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      {!shown.length && <p className="notice">{t.noMatch}</p>}
    </>
  );
}
