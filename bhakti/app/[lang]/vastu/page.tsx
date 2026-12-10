import type { Metadata } from "next";
import VastuCompass from "@/components/VastuCompass";
import { products, vastu } from "@/lib/content";
import ProductCard from "@/components/ProductCard";
import { isLang, t, type Lang } from "@/lib/i18n";

export const metadata: Metadata = { title: "Vastu Shastra for your home" };

export default function VastuPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang).vastu;
  const v = vastu();
  return (
    <div className="wrap">
      <header className="page-top">
        <span className="deva-title" lang={lang === "bn" ? "bn" : "sa"}>{lang === "bn" ? "বাস্তুশাস্ত্র" : "वास्तु शास्त्र"}</span>
        <h1>{d.title}</h1>
        <p>{d.sub}</p>
      </header>
      <VastuCompass lang={lang} dirs={v.directions} askLabel={d.askHome} north={d.north} />
      <section style={{ padding: "32px 0", borderBottom: "2px solid #0e0e0e" }}>
        <h2 style={{ margin: "0 0 16px", fontSize: 32, fontWeight: 900, letterSpacing: "-0.02em" }}>{d.rooms}</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 0 }}>
          {v.rooms.map((r) => (
            <article key={r.slug} id={r.slug} style={{ borderTop: "1px solid #0e0e0e", padding: "18px 24px 18px 0" }}>
              <h3 style={{ margin: "0 0 8px", fontSize: 20 }}>{r.name[lang]}</h3>
              <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>{r.tips[lang].map((tip) => <li key={tip}>{tip}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>
      <section style={{ padding: "32px 0" }}>
        <h2 style={{ margin: "0 0 16px", fontSize: 32, fontWeight: 900, letterSpacing: "-0.02em" }}>{d.pdfs}</h2>
        <div className="products">{products().filter((p) => p.tags.includes("vastu")).map((p) => <ProductCard key={p.slug} p={p} lang={lang} />)}</div>
      </section>
      <p className="mono muted">{d.disclaimer}</p>
    </div>
  );
}
