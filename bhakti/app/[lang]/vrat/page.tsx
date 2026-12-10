import type { Metadata } from "next";
import Link from "next/link";
import { isLang, type Lang } from "@/lib/i18n";
import { st } from "@/lib/i18n-sankalp";
import { VRAT_SLUGS, VRATS } from "@/lib/vrats";

export const metadata: Metadata = { title: "Vrat katha & sankalp — Solah Somvar, Santoshi Mata, Vaibhav Lakshmi, Ekadashi", description: "Vrat kathas, vidhi, udyapan and tips for weekly vrats, with a sankalp tracker for members." };

export default function VratsPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = st(lang);
  return (
    <div className="wrap" style={{ paddingBottom: 56 }}>
      <header className="page-top">
        <span className="label">★ {s.vrats}</span>
        <h1>{s.vrats}</h1>
        <p>{s.vratsSub}</p>
      </header>
      <ul className="vrat-list">
        {VRAT_SLUGS.map((slug) => {
          const v = VRATS[slug];
          return (
            <li key={slug}>
              <Link href={`/${lang}/vrat/${slug}`}>
                <span className="label">{v.deity[lang]} · {v.day[lang]}</span>
                <b>{v.name[lang]}</b>
                <span className="muted">{v.about[lang]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
