import type { Metadata } from "next";
import VastuCompass from "@/components/VastuCompass";
import { products, vastu } from "@/lib/content";
import ProductCard from "@/components/ProductCard";
import PdfCard from "@/components/PdfCard";
import SitePeek from "@/components/SitePeek";
import { authEnabled } from "@/lib/supabase/server";
import { coverUrl, pickName, shopCatalog } from "@/lib/pdf-shop";
import type { PeekBook } from "@/components/SitePeek";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import { isLang, t, type Lang } from "@/lib/i18n";

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/vastu"][lang];
  return pageMeta(lang, "/vastu", { title: c.title, description: c.desc, image: c.image });
}
export const revalidate = 60;

export default async function VastuPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang).vastu;
  const v = vastu();
  // Real books from the shop catalog (Admin → PDF books). The old products.json list is only a fallback when Supabase isn't connected.
  const catalog = authEnabled() ? await shopCatalog() : [];
  const vastuBooks = catalog.filter((p) => p.tags.includes("vastu"));
  const legacy = authEnabled() ? [] : products().filter((p) => p.category === "pdf" && p.tags.includes("vastu"));
  const others = catalog.filter((p) => !p.tags.includes("vastu"));
  const peekBooks: PeekBook[] = [...others, ...vastuBooks].slice(0, 3)
    .map((p) => ({ key: p.slug, name: pickName(p.name, lang), price: p.price, img: coverUrl(p.cover_path) }));
  if (!catalog.length) {
    const pdfs = products().filter((p) => p.category === "pdf");
    const rest = pdfs.filter((p) => !p.tags.includes("vastu"));
    peekBooks.push(...[...rest, ...pdfs.filter((p) => !rest.includes(p))].slice(0, 3).map((p) => ({ key: p.slug, name: p.name[lang], price: p.price, img: p.image })));
  }
  return (
    <div className="wrap">
      <header className="page-top">
        <span className="deva-title" lang={lang === "bn" ? "bn" : "sa"}>{lang === "bn" ? "বাস্তুশাস্ত্র" : "वास्तु शास्त्र"}</span>
        <h1>{d.title}</h1>
        <p>{d.sub}</p>
      </header>
      <VastuCompass lang={lang} dirs={v.directions} askLabel={d.askHome} north={d.north} />
      <section style={{ padding: "32px 0", borderBottom: "2px solid var(--rule)" }}>
        <h2 style={{ margin: "0 0 16px", fontSize: 32, fontWeight: 900, letterSpacing: "-0.02em" }}>{d.rooms}</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 0 }}>
          {v.rooms.map((r) => (
            <article key={r.slug} id={r.slug} style={{ borderTop: "1px solid var(--rule)", padding: "18px 24px 18px 0" }}>
              <h3 style={{ margin: "0 0 8px", fontSize: 20 }}>{r.name[lang]}</h3>
              <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>{r.tips[lang].map((tip) => <li key={tip}>{tip}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>
      {(vastuBooks.length > 0 || legacy.length > 0) && (
        <section style={{ padding: "32px 0" }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 32, fontWeight: 900, letterSpacing: "-0.02em" }}>{d.pdfs}</h2>
          <div className="products">
            {vastuBooks.map((p) => <PdfCard key={p.slug} p={p} lang={lang} />)}
            {legacy.map((p) => <ProductCard key={p.slug} p={p} lang={lang} />)}
          </div>
        </section>
      )}
      <SitePeek lang={lang} books={peekBooks} />
      <p className="mono muted">{d.disclaimer}</p>
    </div>
  );
}
