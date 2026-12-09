import type { Metadata } from "next";
import Link from "next/link";
import { memberItems } from "@/lib/content";
import { isLang, type Lang } from "@/lib/i18n";
import { acc } from "@/lib/i18n-account";
import { Locked, memberGate } from "@/components/MemberGate";

export const metadata: Metadata = { title: "Members area", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function MembersPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const a = acc(lang);
  const ok = await memberGate();
  const items = memberItems();
  return (
    <div className="wrap">
      <header className="page-top">
        <span className="label">★ {a.member.toUpperCase()}</span>
        <h1>{a.membersTitle}</h1>
      </header>
      {!ok ? <Locked lang={lang} /> : items.length === 0 ? (
        <p className="notice" style={{ margin: "28px 0" }}>{a.membersComingSoon}</p>
      ) : (
        <ol className="toc" style={{ padding: "24px 0" }}>
          {items.map((x, i) => (
            <li key={x.slug}>
              <Link href={`/${lang}/members/${x.slug}`}><span className="n">{i + 1}</span><span><b>{x.title[lang]}</b><br /><span className="muted">{x.summary[lang]}</span></span></Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
