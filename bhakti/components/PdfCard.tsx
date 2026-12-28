import { coverUrl, pdfCheckoutEnabled, PDF_LANG_NAMES, pickName, preferredFile, type PdfProduct } from "@/lib/pdf-shop";
import { num, type Lang } from "@/lib/i18n";
import { shopT } from "@/lib/i18n-shop";
import BuyPdf from "./BuyPdf";

function Placeholder() {
  return (
    <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true"><path d="M24 8h34l18 18v62H24z" fill="#fff" stroke="#0e0e0e" strokeWidth="3" /><path d="M58 8v18h18" fill="none" stroke="#0e0e0e" strokeWidth="3" /><rect x="32" y="56" width="36" height="16" fill="#c4211a" /><text x="38" y="68" fontFamily="'JetBrains Mono', monospace" fontSize="11" fill="#fff">PDF</text><text x="34" y="46" fontFamily="'Rozha One', serif" fontSize="22" fill="#0e0e0e">ॐ</text></svg>
  );
}

/** A PDF book from the Supabase catalog: cover, name, price, languages, buy / member download. */
export default function PdfCard({ p, lang }: { p: PdfProduct; lang: Lang }) {
  const s = shopT(lang);
  const name = pickName(p.name, lang);
  const cover = coverUrl(p.cover_path);
  const options = p.files.map((f) => ({ code: f.lang, name: f.label ? `${PDF_LANG_NAMES[f.lang]} · ${f.label}` : PDF_LANG_NAMES[f.lang] }));
  return (
    <article className="product" id={`book-${p.slug}`} style={{ scrollMarginTop: 90 }}>
      <div className="pic">{cover ? <img src={cover} alt={name} loading="lazy" /> : <Placeholder />}</div>
      <div className="body">
        <span className="label">PDF · {s.langs}: {options.map((o) => o.name).join(" / ")}</span>
        <h3>{name}</h3>
        <p style={{ margin: 0 }}>{pickName(p.description, lang)}</p>
        <span className="price">
          ₹{num(p.price.toLocaleString("en-IN"), lang)}
          {p.mrp && p.mrp > p.price ? <s className="muted" style={{ fontWeight: 400, marginLeft: 8 }}>₹{num(p.mrp.toLocaleString("en-IN"), lang)}</s> : null}
        </span>
        <BuyPdf slug={p.slug} title={name} price={p.price} options={options} initial={preferredFile(p, lang)?.lang ?? options[0]?.code}
          lang={lang} memberIncluded={p.member_included} checkoutOn={pdfCheckoutEnabled()} />
      </div>
    </article>
  );
}
