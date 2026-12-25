import Link from "next/link";
import { notFound } from "next/navigation";
import { memberItems } from "@/lib/content";
import { isLang, type Lang } from "@/lib/i18n";
import { acc } from "@/lib/i18n-account";
import { Locked, memberGate } from "@/components/MemberGate";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

export default async function MemberItemPage(props: { params: Promise<{ lang: string; slug: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const item = memberItems().find((x) => x.slug === params.slug);
  if (!item) notFound();
  const ok = await memberGate();
  return (
    <div className="wrap">
      <p className="crumbs"><Link href={`/${lang}/members`}>{acc(lang).membersTitle}</Link></p>
      <header className="page-top"><h1>{item.title[lang]}</h1></header>
      {ok ? (
        <article className="reading" lang={lang}>{item.body[lang].split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}</article>
      ) : <Locked lang={lang} />}
    </div>
  );
}
