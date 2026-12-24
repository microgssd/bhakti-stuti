import type { Metadata } from "next";
import Calendar from "@/components/Calendar";
import { CITIES } from "@/lib/panchang";
import ProductCard from "@/components/ProductCard";
import { products } from "@/lib/content";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import { isLang, t, type Lang } from "@/lib/i18n";

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/calendar"][lang];
  return pageMeta(lang, "/calendar", { title: c.title, description: c.desc, image: c.image });
}

export default function CalendarPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang).calendar;
  return (
    <div className="wrap">
      <header className="page-top">
        <span className="deva-title" lang="sa">एकादशी</span>
        <h1>{d.title}</h1>
        <p>{d.sub}</p>
      </header>
      <Calendar lang={lang} cities={CITIES.map(({ id, name, tz }) => ({ id, name, tz }))} />
      <section style={{ padding: "8px 0 24px" }}>
        <div className="products">{products().filter((p) => p.tags.includes("ekadashi")).map((p) => <ProductCard key={p.slug} p={p} lang={lang} />)}</div>
      </section>
    </div>
  );
}
