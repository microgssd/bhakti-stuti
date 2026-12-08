import Link from "next/link";
import type { Metadata } from "next";
import ProductCard from "@/components/ProductCard";
import { products } from "@/lib/content";
import { isLang, t, type Lang } from "@/lib/i18n";

export const metadata: Metadata = { title: "Shop — PDF guides and jewellery" };

export default function ShopPage({ params, searchParams }: { params: { lang: string }; searchParams: { cat?: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang).shop;
  const cat = searchParams.cat === "pdf" || searchParams.cat === "jewelry" ? searchParams.cat : "all";
  const list = products().filter((p) => cat === "all" || p.category === cat);
  const tabs: [string, string][] = [["all", d.all], ["pdf", d.pdf], ["jewelry", d.jewelry]];
  return (
    <div className="wrap">
      <header className="page-top">
        <span className="deva-title" lang="hi">पूर्णता साज</span>
        <h1>{d.title}</h1>
        <p>{d.sub}</p>
      </header>
      <nav className="shop-tabs" aria-label={d.title}>
        {tabs.map(([k, label]) => (
          <Link key={k} className="btn" href={`/${lang}/shop${k === "all" ? "" : `?cat=${k}`}`} aria-current={cat === k ? "page" : undefined}>{label}</Link>
        ))}
      </nav>
      <div className="products">{list.map((p) => <ProductCard key={p.slug} p={p} lang={lang} />)}</div>
      <p className="mono muted">{d.note}</p>
    </div>
  );
}
