import type { Metadata } from "next";
import Link from "next/link";
import { memberItems } from "@/lib/content";
import { isLang, type Lang } from "@/lib/i18n";
import { acc } from "@/lib/i18n-account";
import { pt } from "@/lib/i18n-practice";
import { currentMember } from "@/lib/member";
import { coverUrl, PDF_LANG_NAMES, pickName, shopCatalog } from "@/lib/pdf-shop";
import MemberBadge from "@/components/practice/MemberBadge";
import { MemberLocked } from "@/components/practice/MemberLocked";

export const metadata: Metadata = { title: "Members area", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function MembersPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const a = acc(lang), p = pt(lang);
  const m = await currentMember();
  if (!m) {
    return (
      <div className="wrap">
        <header className="page-top"><span className="label">★ {a.member.toUpperCase()}</span><h1>{a.membersTitle}</h1></header>
        <MemberLocked lang={lang} />
      </div>
    );
  }
  const books = (await shopCatalog()).filter((b) => b.member_included);
  const items = memberItems();
  return (
    <div className="wrap" style={{ paddingBottom: 56 }}>
      <header className="page-top practice-head">
        <div><span className="label">★ {a.member.toUpperCase()}</span><h1>{a.membersTitle}</h1></div>
        <MemberBadge lang={lang} since={m.profile.member_since ?? null} />
      </header>

      <div className="two-col" style={{ margin: "8px 0 32px" }}>
        <Link className="feature-card" href={`/${lang}/practice`}><b>{p.myPractice}</b><span>{p.japa} · {p.paths} · {p.reminders} · {p.shreeTools}</span></Link>
        <Link className="feature-card" href={`/${lang}/festivals`}><b>{p.festivals}</b><span>{p.festivalsSub}</span></Link>
      </div>

      <h2>{p.pdfs}</h2>
      <p className="muted">{p.pdfsSub}</p>
      <ul className="member-books">
        {books.map((b) => (
          <li key={b.slug}>
            {coverUrl(b.cover_path) && <img src={coverUrl(b.cover_path)!} alt="" width={72} height={96} loading="lazy" />}
            <div>
              <b>{pickName(b.name, lang)}</b>
              <div className="lang-links">
                {b.files.map((f) => (
                  <a key={f.lang} className="btn small" href={`/api/members/pdf?slug=${b.slug}&file=${f.lang}&site=${lang}`}>↓ {PDF_LANG_NAMES[f.lang]}</a>
                ))}
              </div>
            </div>
          </li>
        ))}
        {!books.length && <li className="muted">{p.noneYet}</li>}
      </ul>

      {items.length > 0 && (
        <>
          <h2>{a.membersTitle}</h2>
          <ol className="toc" style={{ padding: "12px 0" }}>
            {items.map((x, i) => (
              <li key={x.slug}><Link href={`/${lang}/members/${x.slug}`}><span className="n">{i + 1}</span><span><b>{x.title[lang]}</b><br /><span className="muted">{x.summary[lang]}</span></span></Link></li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
