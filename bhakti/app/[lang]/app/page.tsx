import AppDownloadButton from "@/components/AppDownloadButton";
import type { Metadata } from "next";
import { isLang, type Lang } from "@/lib/i18n";
import { appT } from "@/lib/i18n-app";
import { appPageT } from "@/lib/i18n-app-page";
import AppFilm from "@/components/AppFilm";
import { latestRelease, mb } from "@/lib/app-release";
import { pageMeta } from "@/lib/site";
import { appVideo } from "@/lib/tutorials";

export const revalidate = 60;
export function generateStaticParams() { return [{ lang: "en" }, { lang: "hi" }, { lang: "bn" }]; }

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const t = appT(lang);
  return pageMeta(lang, "/app", { title: t.metaTitle, description: t.metaDesc });
}

const LOCALE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", bn: "bn-IN" };

/** Download page for the Android app (APK served from this site, not Google Play). */
export default async function AppPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const t = appT(lang);
  const p = appPageT(lang);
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
                <AppDownloadButton href="/api/app/download" download size="lg" top={`${t.free} · ${mb(r.bytes)}`} label={t.download} />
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
          <AppFilm lang={lang} play={p.film.play} length={p.film.length} yt={await appVideo(lang)} />
        </div>
      </section>

      <div className="wrap ap-body">
        <section className="ap-sec">
          <h2>{p.whyTitle}</h2>
          <p className="ap-sub">{p.whySub}</p>
          <div className="ap-cmp" role="table" aria-label={p.whyTitle}>
            <div className="ap-cr ap-ch" role="row"><span role="columnheader" /><span role="columnheader">{p.colApp}</span><span role="columnheader">{p.colWeb}</span></div>
            {p.why.map(([need, app, web]) => (
              <div className="ap-cr" role="row" key={need}>
                <b role="rowheader">{need}</b>
                <span role="cell" data-h={p.colApp}>{app}</span>
                <span role="cell" data-h={p.colWeb}>{web}</span>
              </div>
            ))}
          </div>
          <p className="ap-fine">{p.whyNote}</p>
        </section>

        <section className="ap-sec">
          <h2>{p.tourTitle}</h2>
          <p className="ap-sub">{p.tourSub}</p>
          <div className="ap-tour">
            {p.tour.map((x) => (
              <article className="ap-stop" key={x.shot} data-shot={x.shot}>
                <div className="ap-pic"><img src={`/img/app/${x.shot}-${lang}.webp`} width={540} height={1170} alt={x.title} loading="lazy" decoding="async" /></div>
                <div className="ap-say">
                  <p className="ap-k2">{x.kicker}</p>
                  <h3>{x.title}</h3>
                  <p>{x.text}</p>
                  <dl>
                    <div><dt>{p.tip}</dt><dd>{x.tip}</dd></div>
                    <div><dt>{p.note}</dt><dd>{x.note}</dd></div>
                  </dl>
                </div>
              </article>
            ))}
          </div>
        </section>

        {r && (
          <section className="ap-sec">
            <h2>{t.howTitle}</h2>
            <ol className="ap-steps">
              {t.steps.map(([h, p], i) => <li key={h}><span className="ap-n">{i + 1}</span><div><b>{h}</b><p>{p}</p></div></li>)}
            </ol>
          </section>
        )}

        <section className="ap-sec">
          <h2>{p.startTitle}</h2>
          <ol className="ap-steps">
            {p.start.map(([h, x], i) => <li key={h}><span className="ap-n">{i + 1}</span><div><b>{h}</b><p>{x}</p></div></li>)}
          </ol>
        </section>

        {r && notes && (
          <section className="ap-sec">
            <h2>{t.newTitle(r.version_name)}</h2>
            <p className="ap-notes">{notes}</p>
          </section>
        )}

        <section className="ap-sec">
          <h2>{p.askTitle}</h2>
          <div className="ap-ask">{p.ask.map(([q, x]) => <details key={q}><summary>{q}</summary><p>{x}</p></details>)}</div>
        </section>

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

        {r && (
          <section className="ap-end">
            <h2>{p.endTitle}</h2>
            <p>{p.endSub}</p>
            <AppDownloadButton href="/api/app/download" download size="lg" top={`${t.free} · ${mb(r.bytes)}`} label={t.download} />
          </section>
        )}
      </div>
    </div>
  );
}
