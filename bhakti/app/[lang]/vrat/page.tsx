import type { Metadata } from "next";
import { isLang, type Lang } from "@/lib/i18n";
import { vrt } from "@/lib/i18n-vrat";
import { CITIES } from "@/lib/panchang";
import { ALL_VRATS, REGION_ORDER, REGIONS, type AnyVrat } from "@/lib/vrats-all";
import VratList from "@/components/vrat/VratList";
import AppNudge from "@/components/AppNudge";

export const metadata: Metadata = {
  title: "Vrat katha & vidhi — weekly, monthly and regional vratas with dates for your city",
  description: "Solah Somvar, Santoshi Mata, Lokkhi Brata, Pradosh, Sankashti, Neel Shashthi, Jitiya, Varalakshmi and more: katha, vidhi, food, udyapan and next dates.",
};

const glyphOf = (v: AnyVrat) => v.glyph ?? (v.kind.type === "ekadashi" ? "tulsi" : v.kind.type === "sawan" ? "trishul"
  : v.kind.type === "weekly" ? ({ 1: "moon", 2: "gada", 4: "book", 5: "lotus" } as Record<number, string>)[v.kind.weekday] ?? "diya" : "diya");

export default function VratsPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = vrt(lang);
  return (
    <div className="wrap" style={{ paddingBottom: 56 }}>
      <header className="page-top">
        <span className="label">★ {ALL_VRATS.length} {s.count}</span>
        <h1>{s.title}</h1>
        <p>{s.sub}</p>
      </header>
      <AppNudge lang={lang} />
      <VratList
        lang={lang}
        items={ALL_VRATS.map((v) => ({ slug: v.slug, region: v.region, glyph: glyphOf(v), name: v.name[lang], deity: v.deity[lang], day: v.day[lang], about: v.about[lang] }))}
        regions={REGION_ORDER.map((r) => ({ id: r, name: REGIONS[r][lang] }))}
        cities={CITIES.map((c) => ({ id: c.id, name: c.name }))}
        labels={{ all: s.all, next: s.next, city: s.city, today: s.today }}
      />
    </div>
  );
}
