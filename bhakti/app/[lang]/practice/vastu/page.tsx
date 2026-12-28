import type { Metadata } from "next";
import Link from "next/link";
import { isLang, type Lang } from "@/lib/i18n";
import { pt } from "@/lib/i18n-practice";
import { currentMember } from "@/lib/member";
import { VastuCheck } from "@/components/practice/ShreeTools";
import { MemberLocked } from "@/components/practice/MemberLocked";

export const metadata: Metadata = { title: "Vastu check", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function VastuCheckPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const p = pt(lang);
  const m = await currentMember();
  return (
    <div className="wrap" style={{ paddingBottom: 56 }}>
      <header className="page-top">
        <span className="label"><Link href={`/${lang}/practice`}>{p.myPractice}</Link> · {p.shreeTools}</span>
        <h1>{p.vastu}</h1>
        <p>{p.vastuSub}</p>
      </header>
      {m ? <VastuCheck lang={lang} /> : <MemberLocked lang={lang} />}
    </div>
  );
}
