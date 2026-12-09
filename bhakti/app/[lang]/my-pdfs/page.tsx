import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authEnabled, currentUser } from "@/lib/supabase/server";
import { MAX_DOWNLOADS, PDF_LANG_NAMES, purchasesFor, shopCatalog, pickName } from "@/lib/pdf-shop";
import { isLang, type Lang } from "@/lib/i18n";
import { shopT } from "@/lib/i18n-shop";

export const metadata: Metadata = { title: "My PDFs", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function MyPdfsPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = shopT(lang);
  if (!authEnabled()) redirect(`/${lang}/shop`);
  const user = await currentUser();
  if (!user) redirect(`/${lang}/membership`);
  const [orders, books] = await Promise.all([purchasesFor(user.id, user.email ?? null), shopCatalog()]);
  const title = (slug: string) => { const b = books.find((x) => x.slug === slug); return b ? pickName(b.name, lang) : slug; };
  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <header className="page-top">
        <span className="label">PDF</span>
        <h1>{s.myPdfs}</h1>
      </header>
      {orders.length === 0 ? (
        <p className="notice" style={{ margin: "24px 0" }}>{s.myPdfsEmpty} <Link href={`/${lang}/shop?cat=pdf`}>→</Link></p>
      ) : (
        <ol className="toc" style={{ padding: "24px 0" }}>
          {orders.map((o, i) => (
            <li key={o.id}>
              <a href={`/api/shop/download?t=${o.download_token}`}>
                <span className="n">{i + 1}</span>
                <span>
                  <b>{title(o.product_slug)}</b> · {PDF_LANG_NAMES[o.lang as keyof typeof PDF_LANG_NAMES] ?? o.lang}<br />
                  <span className="muted mono">{s.bought} {o.paid_at ? new Date(o.paid_at).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }) : ""} · {s.downloadsLeft(Math.max(0, MAX_DOWNLOADS - o.downloads))} · ↓ {s.download}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
