import Link from "next/link";
import AppFilm from "@/components/AppFilm";
import AppDownloadButton from "@/components/AppDownloadButton";
import { ANDROID_APP_URL, androidAppHref } from "@/lib/app-links";
import { appT } from "@/lib/i18n-app";
import { appPageT } from "@/lib/i18n-app-page";
import type { Lang } from "@/lib/i18n";
import { tutT } from "@/lib/i18n-tutorials";
import { appVideo } from "@/lib/tutorials";

/** Home page: the app video beside three good reasons and the download button. */
export default async function AppBand({ lang }: { lang: Lang }) {
  const t = appT(lang), p = appPageT(lang);
  return (
    <section className="ab" aria-labelledby="ab-h" data-lang={lang}>
      <AppFilm lang={lang} play={p.film.play} length={p.film.length} yt={await appVideo(lang)} />
      <div className="ab-copy">
        <p className="ap-kicker">{t.kicker}</p>
        <h2 id="ab-h">{p.film.title}</h2>
        <p className="ab-sub">{p.film.sub}</p>
        <ul>{p.why.slice(0, 3).map(([need, app]) => <li key={need}><b>{need}</b><span>{app}</span></li>)}</ul>
        <AppDownloadButton href={androidAppHref(lang)} top={t.free} label={t.download} external={!!ANDROID_APP_URL} />
        <Link className="ab-more" href={`/${lang}/app`}>{p.film.more} →</Link>
        <Link className="ab-more" href={`/${lang}/learn`}>{tutT(lang).pc} →</Link>
      </div>
    </section>
  );
}
