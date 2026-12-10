import Link from "next/link";
import type { Metadata } from "next";
import ProductCard from "@/components/ProductCard";
import PdfCard from "@/components/PdfCard";
import { products } from "@/lib/content";
import { authEnabled } from "@/lib/supabase/server";
import { shopCatalog } from "@/lib/pdf-shop";
import { isLang, t, type Lang } from "@/lib/i18n";

export const metadata: Metadata = { title: "Shop — PDF guides and jewellery" };
export const revalidate = 60;

export default async function ShopPage({ params, searchParams }: { params: { lang: string }; searchParams: { cat?: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang).shop;
  const cat = searchParams.cat === "pdf" || searchParams.cat === "jewelry" ? searchParams.cat : "all";
  // PDFs come from Supabase (managed in Admin → PDF books). Until Supabase is connected, the old list is shown.
  const pdfs = authEnabled() ? await shopCatalog() : [];
  const legacyPdfs = authEnabled() ? [] : products().filter((p) => p.category === "pdf");
  const jewellery = products().filter((p) => p.category === "jewelry");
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
      <div className="products">
        {cat !== "jewelry" && pdfs.map((p) => <PdfCard key={p.slug} p={p} lang={lang} />)}
        {cat !== "jewelry" && legacyPdfs.map((p) => <ProductCard key={p.slug} p={p} lang={lang} />)}
        {cat !== "pdf" && jewellery.map((p) => <ProductCard key={p.slug} p={p} lang={lang} />)}
      </div>
      <p className="mono muted">{d.note}</p>
    </div>
  );
}
