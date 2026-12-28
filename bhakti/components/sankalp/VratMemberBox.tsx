"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import StartSankalp from "@/components/sankalp/StartSankalp";
import { MemberLocked } from "@/components/practice/MemberLocked";

type Me = { member: false } | { member: true; active: string | null; city: string; tradition: string; tips: string[] };
type Labels = { take: string; membersOnly: string; mySankalps: string; open: string; proTips: string; badge: string };

/** The sankalp box and members-only tips on a vrat page. The page itself is static; this part loads afterwards. */
export default function VratMemberBox({ lang, vrat, counts, cities, showTradition, labels }: {
  lang: Lang; vrat: string; counts: number[]; cities: { id: string; name: string }[]; showTradition: boolean; labels: Labels;
}) {
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`/api/vrat-me?vrat=${encodeURIComponent(vrat)}&lang=${lang}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { member: false }))
      .catch(() => ({ member: false }))
      .then((j) => { if (live) setMe(j as Me); });
    return () => { live = false; };
  }, [vrat, lang]);

  if (!me) {
    return (
      <section className="sankalp-box" id="sankalp" aria-busy="true">
        <div className="sk-line" style={{ width: "40%", height: 22 }} />
        <div className="sk-line" style={{ width: "75%" }} />
        <div className="sk-line" style={{ width: "30%", height: 40, marginTop: 12 }} />
      </section>
    );
  }
  if (!me.member) {
    return (
      <section className="sankalp-box" id="sankalp">
        <h2>{labels.take}</h2><p>{labels.membersOnly}</p><MemberLocked lang={lang} />
      </section>
    );
  }
  return (
    <>
      <section className="sankalp-box" id="sankalp">
        <span className="mo-badge">★ {labels.badge}</span>
        {me.active ? (
          <Link className="btn solid big" href={`/${lang}/sankalp/${me.active}`}>{labels.mySankalps} · {labels.open} →</Link>
        ) : (
          <>
            <h2>{labels.take}</h2>
            <StartSankalp lang={lang} vrat={vrat} counts={counts} cities={cities} city={me.city} tradition={me.tradition} showTradition={showTradition} />
          </>
        )}
      </section>
      <section className="pro-tips">
        <span className="mo-badge inline">★ {labels.badge}</span>
        <h2>💡 {labels.proTips}</h2>
        <ul>{me.tips.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>
    </>
  );
}
