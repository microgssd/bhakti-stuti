import type { Metadata } from "next";
import InlineShree from "@/components/InlineShree";
import { chalisa, playlists } from "@/lib/content";
import ReadAlongVideo from "@/components/ReadAlongVideo";
import Link from "next/link";
import { pt } from "@/lib/i18n-path";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import { isLang, num, t, type Lang } from "@/lib/i18n";
import BhajanInApp from "@/components/BhajanInApp";
import { SHOW } from "@/lib/switches";
export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/chalisa"][lang];
  return pageMeta(lang, "/chalisa", { title: c.title, description: c.desc, image: "/img/chalisa/hanuman-share.jpg" });
}

export default async function ChalisaPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang);
  const c = chalisa();
  const bn = lang === "bn";
  const video = playlists().find((p) => p.slug === "chalisa")?.videos?.[0];
  const Block = ({ label, line, id, n }: { label: string; line: { text: string; en: string; hi?: string; bn?: string; textBn?: string }; id?: string; n?: number }) => (
    <li id={id} style={{ borderTop: "1px solid var(--rule)", padding: "20px 0", display: "grid", gridTemplateColumns: "90px minmax(0,1fr)", gap: 16 }}>
      <span className="label">{label}</span>
      <span style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {bn && line.textBn ? (
          <>
            <span className="chalisa-bn" lang="bn" style={{ fontSize: "clamp(19px, 5vw, 23px)", whiteSpace: "pre-line", lineHeight: 1.6 }}>{line.textBn}</span>
            <span className="sanskrit muted" lang="hi" style={{ fontSize: 15 }}>{line.text}</span>
          </>
        ) : (
          <span className="sanskrit" lang="hi" style={{ fontSize: 22 }}>{line.text}</span>
        )}
        <span lang={lang !== "en" && line[lang] ? lang : "en"} style={{ fontSize: 16 }}>{(lang !== "en" && line[lang]) || line.en}</span>
        {n && <InlineShree lang={lang} label={d.misc.explain} refs={[`HC ${n}`]} question={d.misc.explainChaupai.replace("{n}", String(n))} small />}
      </span>
    </li>
  );
  return (
    <div className="wrap">
      <header className="page-top">
        {bn ? <span className="deva-title" lang="bn">শ্রী হনুমান চালিশা</span> : <span className="deva-title" lang="hi">श्री हनुमान चालीसा</span>}
        <h1>{d.chalisa.title}</h1>
        <p>{d.chalisa.by}</p>
        <p><Link href={`/${lang}/path`}>{pt(lang).back} →</Link></p>
        {lang === "en" && <p className="mono muted">{c.note}</p>}
        {bn && c.noteBn && <p className="mono muted">{c.noteBn}</p>}
      </header>
      {!SHOW.youtube && <BhajanInApp lang={lang} chalisa />}
      {SHOW.youtube && video && (
        <ReadAlongVideo
          video={video}
          img="/img/chalisa/hanuman.webp"
          title={{ en: "Listen and read along", hi: "सुनें और साथ में पढ़ें", bn: "শুনুন আর সঙ্গে পড়ুন" }[lang]}
          by={{ en: "Hariharan, T-Series · plays from YouTube", hi: "हरिहरन, T-Series · YouTube से", bn: "হরিহরন, T-Series · YouTube থেকে" }[lang]}
        />
      )}
      <ol style={{ listStyle: "none", margin: 0, padding: "12px 0" }}>
        {c.opening.map((x, i) => <Block key={`o${i}`} label={d.chalisa.doha} line={x} />)}
        {c.chaupai.map((x) => <Block key={x.n} id={`c${x.n}`} n={x.n} label={`${d.chalisa.chaupai} ${num(x.n!, lang)}`} line={x} />)}
        {c.closing.map((x, i) => <Block key={`c${i}`} label={d.chalisa.doha} line={x} />)}
      </ol>
    </div>
  );
}
