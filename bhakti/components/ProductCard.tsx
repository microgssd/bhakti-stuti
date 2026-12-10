import { shopLink, type Product } from "@/lib/content";
import { num, t, type Lang } from "@/lib/i18n";
import { acc } from "@/lib/i18n-account";

function Placeholder({ category }: { category: Product["category"] }) {
  return category === "pdf" ? (
    <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true"><path d="M24 8h34l18 18v62H24z" fill="#fff" stroke="#0e0e0e" strokeWidth="3" /><path d="M58 8v18h18" fill="none" stroke="#0e0e0e" strokeWidth="3" /><rect x="32" y="56" width="36" height="16" fill="#c4211a" /><text x="38" y="68" fontFamily="'JetBrains Mono', monospace" fontSize="11" fill="#fff">PDF</text><text x="34" y="46" fontFamily="'Rozha One', serif" fontSize="22" fill="#0e0e0e">ॐ</text></svg>
  ) : (
    <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true"><path d="M20 20c0 30 12 46 28 46s28-16 28-46" fill="none" stroke="#0e0e0e" strokeWidth="3" strokeDasharray="1 7" strokeLinecap="round" /><path d="M48 66l-10 12 10 12 10-12z" fill="#c4211a" stroke="#0e0e0e" strokeWidth="2" /></svg>
  );
}

export default function ProductCard({ p, lang }: { p: Product; lang: Lang }) {
  const d = t(lang).shop;
  return (
    <article className="product">
      <div className="pic">{p.image ? <img src={p.image} alt={p.name[lang]} loading="lazy" /> : <Placeholder category={p.category} />}</div>
      <div className="body">
        <span className="label">{p.category === "pdf" ? `${d.pdf} · EN / हिंदी / বাংলা` : d.jewelry}</span>
        <h3>{p.name[lang]}</h3>
        <p style={{ margin: 0 }}>{p.desc[lang]}</p>
        <span className="price">{p.price != null ? `₹${num(p.price.toLocaleString("en-IN"), lang)}` : d.price}</span>
        <a className="btn solid" href={shopLink(p)} target="_blank" rel="noopener" style={{ justifyContent: "center" }}>{d.buy} ↗</a>
        {p.memberFile && process.env.NEXT_PUBLIC_SUPABASE_URL && (
          <a className="member-dl" href={`/api/members/pdf?slug=${p.slug}&lang=${lang}`}>★ {acc(lang).freeForMembers} — {acc(lang).download}</a>
        )}
      </div>
    </article>
  );
}
