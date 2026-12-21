import type { Metadata } from "next";
import { isLang, type Lang } from "@/lib/i18n";
import { appT } from "@/lib/i18n-app";
import { latestRelease, mb } from "@/lib/app-release";
import { pageMeta } from "@/lib/site";

export const revalidate = 60;
export function generateStaticParams() { return [{ lang: "en" }, { lang: "hi" }, { lang: "bn" }]; }

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const t = appT(lang);
  return pageMeta(lang, "/app", { title: t.metaTitle, description: t.metaDesc });
}

const LOCALE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", bn: "bn-IN" };

/** Download page for the Android app (APK served from this site, not Google Play). */
export default async function AppPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const t = appT(lang);
  const r = await latestRelease();
  const notes = r ? (r.notes[lang] || r.notes.en || "").trim() : "";
  const date = r ? new Date(r.created_at).toLocaleDateString(LOCALE[lang], { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) : "";
  return (
    <div className="ap" data-lang={lang}>
      <section className="ap-hero">
        <div className="wrap ap-hero-in">
          <div className="ap-copy">
            <p className="ap-kicker">{t.kicker}</p>
            <h1>{t.title}</h1>
            <p className="ap-lead">{t.lead}</p>
            {r ? (
              <>
                <a className="ap-dl" href="/api/app/download" download>
                  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 20h16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  {t.download}
                </a>
                <p className="ap-meta">{t.version(r.version_name, mb(r.bytes), date)} · {t.needs}</p>
              </>
            ) : (
              <>
                <span className="ap-dl off" aria-disabled="true">{t.soon}</span>
                <p className="ap-meta">{t.soonNote}</p>
              </>
            )}
            <p className="ap-meta">{t.iphone}</p>
          </div>
          <div className="ap-phone" aria-hidden="true">
            <div className="ap-screen">
              <span className="ap-bha">भ</span>
              <span className="ap-name">Bhakti Stuti</span>
              <span className="ap-line" /><span className="ap-line short" />
              <span className="ap-card" /><span className="ap-card" />
            </div>
          </div>
        </div>
      </section>

      <div className="wrap ap-body">
        <ul className="ap-feats">
          {t.features.map(([h, p]) => <li key={h}><b>{h}</b><span>{p}</span></li>)}
        </ul>

        {r && (
          <section className="ap-sec">
            <h2>{t.howTitle}</h2>
            <ol className="ap-steps">
              {t.steps.map(([h, p], i) => <li key={h}><span className="ap-n">{i + 1}</span><div><b>{h}</b><p>{p}</p></div></li>)}
            </ol>
          </section>
        )}

        {r && notes && (
          <section className="ap-sec">
            <h2>{t.newTitle(r.version_name)}</h2>
            <p className="ap-notes">{notes}</p>
          </section>
        )}

        <div className="ap-two">
          <section className="ap-box">
            <h3>{t.safeTitle}</h3>
            <p>{t.safe}</p>
            {r?.sha256 && <p className="ap-sha"><span>{t.fingerprint}</span> <code>{r.sha256}</code></p>}
          </section>
          <section className="ap-box">
            <h3>{t.updTitle}</h3>
            <p>{t.upd}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
