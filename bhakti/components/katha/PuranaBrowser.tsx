"use client";
import Link from "next/link";
import { useState } from "react";

type F = "all" | "vishnu" | "shiva" | "devi" | "sun" | "lesson";
type Card = { id: string; n: string; name: string; short: string; tags: string[] };
type Theme = { id: string; name: string; stories: { slug: string; title: string; lesson: string; thumb: string }[] };

/** The list of Puranas with filter buttons, and the same stories sorted by what they teach. */
export default function PuranaBrowser({ base, cards, themes, labels, filterLabel, lessonH }: { base: string; cards: Card[]; themes: Theme[]; labels: Record<F, string>; filterLabel: string; lessonH: string }) {
  const [f, setF] = useState<F>("all");
  const tabs = (Object.keys(labels) as F[]).filter((k) => k !== "lesson" || themes.length > 0);
  return (
    <>
      <div className="kt-chips pu-tabs" role="group" aria-label={filterLabel}>
        {tabs.map((k) => <button key={k} type="button" className="kt-chip" aria-pressed={f === k} onClick={() => setF(k)}>{labels[k]}</button>)}
      </div>
      <ul className="pu-grid" hidden={f === "lesson"}>
        {cards.map((c) => (
          <li key={c.id} hidden={f !== "all" && !c.tags.includes(f)}>
            <Link href={`${base}/puranas/${c.id}`} className="pu-card"><span className="pu-n" aria-hidden="true">{c.n}</span><b>{c.name}</b><span>{c.short}</span></Link>
          </li>
        ))}
      </ul>
      {themes.length > 0 && (
        <div hidden={f !== "lesson"}>
          <h2 className="pk-h pu-lh">{lessonH}</h2>
          {themes.map((t) => (
            <section key={t.id} className="pu-theme" aria-labelledby={`t-${t.id}`}>
              <h3 id={`t-${t.id}`}>{t.name}</h3>
              <div className="pu-rows">
                {t.stories.map((s) => (
                  <Link key={s.slug} href={`${base}/${s.slug}`} className="pu-row">
                    {s.thumb && <img src={s.thumb} alt="" width={96} height={56} loading="lazy" />}
                    <span><b>{s.title}</b><small>{s.lesson}</small></span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
