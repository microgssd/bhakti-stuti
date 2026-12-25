import type { Metadata } from "next";
import Link from "next/link";
import JoinButton from "@/components/JoinButton";
import { isLang, type Lang } from "@/lib/i18n";
import { acc } from "@/lib/i18n-account";
import { FREE_DAILY } from "@/lib/limits";
import { pt } from "@/lib/i18n-practice";
import { LIFETIME_PAISE } from "@/lib/membership";
import MemberPanelDemo from "@/components/MemberPanelDemo";
import { SHOW } from "@/lib/switches";
import { APP_ONLY } from "@/lib/app-only";
export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang: l } = await props.params;
  const lang = (isLang(l) ? l : "en") as Lang;
  return SHOW.membership ? { title: "Membership · ₹199 / month or ₹1,499 lifetime" } : { title: APP_ONLY[lang].title, robots: { index: false, follow: true } };
}

export default async function MembershipPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const a = acc(lang);
  if (!SHOW.membership) {
    const o = APP_ONLY[lang];
    return (
      <div className="wrap ao" style={{ paddingBottom: 56 }}>
        <header className="page-top">
          <span className="label">{o.badge}</span>
          <h1>{o.title}</h1>
        </header>
        <section className="ao-card">
          <span className="ao-soon">{o.soon}</span>
          <p>{o.text}</p>
          <p className="ao-free">{o.free}</p>
          <JoinButton lang={lang} />
          <Link className="ao-btn" href={`/${lang}/app`}>{o.get} →</Link>
        </section>
        <h2 className="ao-h">{o.benefits}</h2>
        <ul className="benefits ao-list">
          {a.mBenefits.map(([title, text]) => (
            <li key={title}><span className="tick" aria-hidden="true">✓</span><span><b>{title}</b>{text.replace("{n}", String(FREE_DAILY))}</span></li>
          ))}
        </ul>
      </div>
    );
  }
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
        <div className="right" id="plans">
          <JoinButton lang={lang} lifetimePaise={LIFETIME_PAISE} />
        </div>
      </section>

      <section className="panel-peek" aria-labelledby="panel-peek-title">
        <div className="panel-peek-text">
          <span className="label">{a.panelLabel}</span>
          <h2 id="panel-peek-title">{a.panelTitle}</h2>
          <p>{a.panelSub}</p>
          <ol className="panel-peek-list">
            {a.panelPoints.map(([title, text]) => (
              <li key={title}><b>{title}</b><span>{text}</span></li>
            ))}
          </ol>
          <p className="mono muted panel-peek-note">
            {a.panelNote.split(pt(lang).myPractice)[0]}
            <Link href={`/${lang}/practice`}>{pt(lang).myPractice}</Link>
            {a.panelNote.split(pt(lang).myPractice)[1] ?? ""}
          </p>
          <JoinButton lang={lang} compact />
        </div>
        <MemberPanelDemo label={a.panelSub} />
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
