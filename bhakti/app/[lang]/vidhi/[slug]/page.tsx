import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, type Lang } from "@/lib/i18n";
import { vt } from "@/lib/i18n-vidhi";
import { CATS, LEVEL, REGION, kaalOf, samagriOf, stepsOf, vidhiBySlug, weekdayName } from "@/lib/vidhi";
import { L } from "@/lib/vidhi/types";
import { nextDates, vidhiViewer } from "@/lib/vidhi/server";
import { cityById } from "@/lib/panchang";
import { KAAL_NAME } from "@/lib/festivals";
import { dayLabel } from "@/lib/date-label";
import { isVrat } from "@/lib/vrats";
import { pathForFestival, pathHref } from "@/lib/path-texts";
import { pt } from "@/lib/i18n-path";
import VidhiArt from "@/components/icons/VidhiArt";
import HinduIcon from "@/components/icons/HinduIcon";
import Mantra from "@/components/vidhi/Mantra";
import SamagriChecklist from "@/components/vidhi/SamagriChecklist";
import PracticeBar from "@/components/practice/PracticeBar";
import { pageMeta } from "@/lib/site";
import { joinWords } from "@/lib/app-only";
export const dynamic = "force-dynamic";

export async function generateMetadata(props: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const v = vidhiBySlug(params.slug);
  if (!v) return {};
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  return pageMeta(lang, `/vidhi/${params.slug}`, { title: lang === "en" ? `${L(v.name, lang)} — puja vidhi, samagri and mantra` : lang === "hi" ? `${L(v.name, lang)} — पूजा विधि, सामग्री और मंत्र` : `${L(v.name, lang)} — পূজা বিধি, উপকরণ ও মন্ত্র`, description: L(v.about, lang), type: "article" });
}

const VOICE: Record<Lang, "en-IN" | "hi-IN" | "bn-IN"> = { en: "en-IN", hi: "hi-IN", bn: "bn-IN" };

/** Public: the full vidhi. Members: pro tips, the tickable samagri checklist with sharing, and Puja mode. */
export default async function VidhiPage(props: { params: Promise<{ lang: string; slug: string }> }) {
  const params = await props.params;
  const v = vidhiBySlug(params.slug);
  if (!v) notFound();
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const t = vt(lang);
  const { member, city } = await vidhiViewer();
  const dates = await nextDates(city);
  const next = dates[v.slug];
  const steps = stepsOf(v, lang);
  const items = samagriOf(v, lang);
  const cat = CATS.find((c) => c.id === v.cat)!;
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.bhaktistuti.life";
  const kaal = kaalOf(v);
  const whenLine =
    v.when.kind === "daily" ? t.daily
    : v.when.kind === "weekly" ? `${t.weekly} ${weekdayName(v.when.weekday, lang)}`
    : v.when.kind === "solar" ? L(v.when.text, lang)
    : v.when.kind === "any" ? t.anyDay
    : v.when.kind === "tithi" && v.when.month < 0 ? t.monthly : null;

  return (
    <div className="wrap vidhi-detail" style={{ paddingBottom: 56 }}>
      <p className="crumbs"><Link href={`/${lang}/vidhi`}>{t.all}</Link> / {L(cat.name, lang)}</p>
      <VidhiArt main={v.art.main} left={v.art.left} right={v.art.right} tone={v.art.tone} height={200} label={L(v.name, lang)} />
      <header className="page-top">
        <span className="label">{v.deity ? L(v.deity, lang) : L(cat.name, lang)}</span>
        <h1>{L(v.name, lang)}</h1>
      </header>

      <dl className="facts">
        {next && <div className="fact hot"><dt>{t.nextIn} {cityById(city).name}</dt><dd>{dayLabel(next, lang, true)}{kaal ? ` · ${KAAL_NAME[kaal][lang]}` : ""}</dd></div>}
        <div className="fact"><dt>{t.when}</dt><dd>{whenLine ? `${whenLine} — ` : ""}{L(v.timing, lang)}</dd></div>
        <div className="fact"><dt>{t.duration}</dt><dd>~{v.mins} {t.mins}</dd></div>
        <div className="fact"><dt>{t.level}</dt><dd>{L(LEVEL[v.level], lang)}</dd></div>
        <div className="fact"><dt>{t.region}</dt><dd>{L(REGION[v.region], lang)}</dd></div>
      </dl>

      {v.priest && <p className="notice">{t.priest}</p>}

      <section className="vidhi-about">
        <h2>{t.about}</h2>
        <p>{L(v.about, lang)}</p>
        <Mantra dev={v.mantra} lang={lang} />
        {pathForFestival(v.slug).length > 0 && (
          <nav className="path-links" aria-label={pt(lang).related}>
            <span className="label">{pt(lang).title}</span>
            {pathForFestival(v.slug).map((x) => <Link key={x.id} href={`/${lang}${pathHref(x)}`}>{x.title[lang]} →</Link>)}
          </nav>
        )}
      </section>

      <section className={`members-only ${member ? "" : "locked"}`}>
        <span className="mo-badge">★ {t.membersOnly}</span>
        <div className="mo-grid">
          <div>
            <h3>📿 {t.pujaMode}</h3>
            <p>{t.pujaModeText}</p>
            {member ? <Link className="btn solid" href={`/${lang}/vidhi/${v.slug}/mode`}>{t.openMode} →</Link> : <Link className="btn solid" href={`/${lang}/membership`}>{joinWords(lang, t.members)} →</Link>}
          </div>
          {member && v.tips.length > 0 && (
            <div>
              <h3>💡 {t.proTips}</h3>
              <ul>{v.tips.map((x) => <li key={x[0]}>{L(x, lang)}</li>)}</ul>
            </div>
          )}
        </div>
      </section>

      <section>
        <h2>{t.samagri}</h2>
        <p className="muted">{t.samagriNote}</p>
        {member ? (
          <>
            <span className="mo-badge inline">★ {t.checklist}</span>
            <SamagriChecklist slug={v.slug} title={L(v.name, lang)} items={items} url={`${site}/${lang}/vidhi/${v.slug}`} t={{ share: t.share, reset: t.reset, have: t.have }} />
          </>
        ) : (
          <ul className="samagri">
            {items.map((i) => <li key={i.id}><HinduIcon name={i.icon} size={26} /><span>{i.name}</span></li>)}
          </ul>
        )}
      </section>

      <section id="vidhi-steps">
        <h2>{t.steps}</h2>
        <ol className="vsteps">
          {steps.map((s, n) => (
            <li key={n}>
              <span className="vs-n">{n + 1}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
                {s.mantra && <Mantra dev={s.mantra} lang={lang} />}
              </div>
            </li>
          ))}
        </ol>
        <PracticeBar lang={lang} read={`vidhi:${v.slug}`} save={`vidhi:${v.slug}`} listen={{ selector: "#vidhi-steps", voice: VOICE[lang] }} />
      </section>

      {v.bhog && <section><h2>{t.bhog}</h2><p>{L(v.bhog, lang)}</p></section>}

      <section className="dos-donts">
        <div className="dos"><h2>✓ {t.dos}</h2><ul>{v.dos.map((x) => <li key={x[0]}>{L(x, lang)}</li>)}</ul></div>
        <div className="donts"><h2>✕ {t.donts}</h2><ul>{v.donts.map((x) => <li key={x[0]}>{L(x, lang)}</li>)}</ul></div>
      </section>

      {v.note && <p className="notice"><b>{t.note}:</b> {L(v.note, lang)}</p>}

      {v.related && v.related.length > 0 && (
        <section>
          <h2>{t.related}</h2>
          <div className="related-row">
            {v.related.map((r) => {
              if (isVrat(r)) return <Link key={r} className="chip-link" href={`/${lang}/vrat/${r}`}><HinduIcon name="mala" size={20} /> {t.vrat}: {r.replace(/-/g, " ")}</Link>;
              const o = vidhiBySlug(r);
              return o ? <Link key={r} className="chip-link" href={`/${lang}/vidhi/${r}`}><HinduIcon name={o.art.main} size={20} /> {L(o.name, lang)}</Link> : null;
            })}
          </div>
        </section>
      )}
    </div>
  );
}
