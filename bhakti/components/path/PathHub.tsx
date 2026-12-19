"use client";
import Link from "next/link";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import HinduIcon from "@/components/icons/HinduIcon";

export type HubItem = { id: string; href: string; kind: string; deity: string; title: string; sub: string; video: boolean };
type Group = { kind: string; title: string; icon: string };

/** Deity filter and the three groups (chalisa, aarti, stotra). */
export default function PathHub({ lang, items, deities, groups, allLabel }: {
  lang: Lang; items: HubItem[]; deities: { id: string; name: string }[]; groups: Group[]; allLabel: string;
}) {
  const [deity, setDeity] = useState("");
  const used = deities.filter((d) => items.some((i) => i.deity === d.id));
  return (
    <>
      <div className="vl-bar">
        <div className="chip-row" role="tablist" aria-label="Deity">
          {[{ id: "", name: allLabel }, ...used].map((d) => (
            <button key={d.id || "all"} role="tab" aria-selected={deity === d.id} className={`chip${deity === d.id ? " on" : ""}`} onClick={() => setDeity(d.id)}>{d.name}</button>
          ))}
        </div>
      </div>
      {groups.map((g) => {
        const list = items.filter((i) => i.kind === g.kind && (!deity || i.deity === deity));
        if (!list.length) return null;
        return (
          <section key={g.kind} className="vl-group">
            <h2><HinduIcon name={g.icon} size={26} /> {g.title} <span className="muted path-count">{list.length}</span></h2>
            <ul className="path-grid">
              {list.map((i) => (
                <li key={i.id}>
                  <Link href={`/${lang}${i.href}`}>
                    <b>{i.title}</b>
                    <span className="muted">{i.sub}</span>
                    {i.video && <span className="path-play" aria-hidden="true">▶</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
