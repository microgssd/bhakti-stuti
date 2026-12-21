import Link from "next/link";
import type { Metadata } from "next";
import { defaultEdition, editionCounts, editionsAvailable, isRamEdition, kandas, manas, nameIn, type RamEdition } from "@/lib/content";
import { isLang, num, t, type Lang } from "@/lib/i18n";
import { ramT } from "@/lib/i18n-ramayana";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import EditionBar from "@/components/ramayana/EditionBar";

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/ramayana"][lang];
  return pageMeta(lang, "/ramayana", { title: c.title, description: c.desc, image: c.image });
}

export default function RamayanaIndex({ params, searchParams }: { params: { lang: string }; searchParams: { ed?: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang);
  const r = ramT(lang);
  const av = editionsAvailable();
  const ed: RamEdition = isRamEdition(searchParams.ed) && av[searchParams.ed] ? searchParams.ed : defaultEdition(lang);
  const links = Object.fromEntries(Object.entries(av).filter(([, ok]) => ok).map(([e]) => [e, `/${lang}/ramayana?ed=${e}`]));
  const unit = ed === "en" ? d.ramayana.cantos : ed === "sa" ? r.sargas : r.sections;
  return (
    <div className="wrap">
      <header className="page-top">
        <span className="deva-title" lang={ed === "manas" ? "hi" : "sa"}>{ed === "manas" ? "श्रीरामचरितमानस" : "श्रीमद्वाल्मीकीयरामायणम्"}</span>
        <h1>{r.title}</h1>
        <p>{r.sub}</p>
      </header>
      <EditionBar lang={lang} current={ed} links={links} />
      <ol className="ch-list" style={{ padding: "20px 0 28px" }}>
        {kandas().map((k) => {
          const count = editionCounts(k.slug)[ed];
          const manasTitle = ed === "manas" ? manas(k.slug)?.title : undefined;
          return (
            <li key={k.slug}>
              <Link href={`/${lang}/ramayana/${k.slug}?ed=${ed}`}>
                <span className="n">{num(String(k.book).padStart(2, "0"), lang)}</span>
                <span className="t"><b lang={manasTitle ? "hi" : undefined}>{manasTitle ?? nameIn(k, lang)}</b>{(manasTitle ?? nameIn(k, lang)) !== k.sa && <small lang="sa">{k.sa}</small>}</span>
                <span className="c">{count ? `${num(count, lang)} ${unit}` : "—"}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <p className="mono muted">{r.credits[ed]}</p>
    </div>
  );
}
