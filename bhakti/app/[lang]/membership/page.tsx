import type { Metadata } from "next";
import Link from "next/link";
import JoinButton from "@/components/JoinButton";
import { isLang, type Lang } from "@/lib/i18n";
import { acc } from "@/lib/i18n-account";
import { FREE_DAILY } from "@/lib/limits";

export const metadata: Metadata = { title: "Membership · ₹199 / month" };

export default function MembershipPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const a = acc(lang);
  return (
    <div className="wrap">
      <header className="page-top">
        <span className="label">{a.member.toUpperCase()}</span>
        <h1>{a.mTitle}</h1>
        <p style={{ maxWidth: 640 }}>{a.mIntro}</p>
      </header>

      <section className="plan">
        <div className="left">
          <ul className="benefits">
            {a.mBenefits.map(([title, text]) => (
              <li key={title}>
                <span className="tick" aria-hidden="true">✓</span>
                <span><b>{title}</b>{text.replace("{n}", String(FREE_DAILY))}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="right">
          <div className="price">{a.mPrice}<small>{a.mPer}</small></div>
          <JoinButton lang={lang} />
          <p className="mono" style={{ margin: 0, fontSize: 12, opacity: 0.75, lineHeight: 1.6 }}>{a.autoRenew}</p>
        </div>
      </section>

      <section className="adfree" aria-label={a.adFreeTitle}>
        <div className="seal" aria-hidden="true">No<br />Ads<br />ॐ</div>
        <div>
          <h2>{a.adFreeTitle}</h2>
          <p>{a.adFreeText}</p>
        </div>
      </section>
      <p className="mono muted"><Link href={`/${lang}/privacy`}>{a.privacy}</Link></p>
    </div>
  );
}
