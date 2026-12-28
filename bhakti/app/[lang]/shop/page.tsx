import Link from "next/link";
import type { Metadata } from "next";
import ProductCard from "@/components/ProductCard";
import PdfCard from "@/components/PdfCard";
import { products } from "@/lib/content";
import { authEnabled } from "@/lib/supabase/server";
import { PDF_LANG_NAMES, isPdfLang, shopCatalog } from "@/lib/pdf-shop";
import { isLang, t, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import VidhiArt from "@/components/icons/VidhiArt";

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/shop"][lang];
  return pageMeta(lang, "/shop", { title: c.title, description: c.desc, image: c.image });
}
export const revalidate = 60;

/** PDF books only (jewellery was removed from the site). Filter by the language a book is available in. */
export default async function ShopPage(
  props: { params: Promise<{ lang: string }>; searchParams: Promise<{ pl?: string }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang).shop;
  // PDFs come from Supabase (managed in Admin → PDF books). Until Supabase is connected, the old list is shown.
  const all = authEnabled() ? await shopCatalog() : [];
  const legacy = authEnabled() ? [] : products().filter((p) => p.category === "pdf");
  const langs = [...new Set(all.flatMap((p) => p.files.map((f) => f.lang)))];
  const pl = isPdfLang(searchParams.pl) && langs.includes(searchParams.pl) ? searchParams.pl : null;
  const pdfs = pl ? all.filter((p) => p.files.some((f) => f.lang === pl)) : all;
  return (
    <div className="wrap">
      <VidhiArt main="book" left="lotus" right="diya" tone="gold" height={150} />
      <header className="page-top">
        <span className="deva-title" lang="hi">भक्ति-स्तुति</span>
        <h1>{d.title}</h1>
        <p>{d.sub}</p>
      </header>
      {langs.length > 1 && (
        <nav className="chips shop-langs" aria-label={d.pdf}>
          <Link href={`/${lang}/shop`} className={!pl ? "on" : ""}>{d.all}</Link>
          {langs.map((l) => <Link key={l} href={`/${lang}/shop?pl=${l}`} className={pl === l ? "on" : ""}>{PDF_LANG_NAMES[l]}</Link>)}
        </nav>
      )}
      <div className="products">
        {pdfs.map((p) => <PdfCard key={p.slug} p={p} lang={lang} />)}
        {legacy.map((p) => <ProductCard key={p.slug} p={p} lang={lang} />)}
      </div>
      <p className="mono muted">{d.note}</p>
    </div>
  );
}
