import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, type Lang } from "@/lib/i18n";
import { ct } from "@/lib/i18n-chanakya";
import { CHANAKYA, chanakyaChapter } from "@/lib/chanakya";
import ChanakyaReader from "@/components/chanakya/ChanakyaReader";
import { pageMeta } from "@/lib/site";

export function generateStaticParams() {
  return CHANAKYA.map((c) => ({ ch: String(c.n) }));
}
export const dynamicParams = false;

export async function generateMetadata(props: { params: Promise<{ lang: string; ch: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = ct(lang);
  const c = chanakyaChapter(+params.ch);
  if (!c) return {};
  return pageMeta(lang, `/chanakya/${c.n}`, {
    title: `${s.title} · ${s.chapter(c.n)}`,
    description: c.verses[0] ? `${s.title} ${s.chapter(c.n)}: ${c.verses[0][lang]}` : s.metaDesc,
    image: "/og/chanakya.jpg",
    type: "article",
  });
}

export default async function ChanakyaChapterPage(props: { params: Promise<{ lang: string; ch: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = chanakyaChapter(+params.ch);
  if (!c) notFound();
  const s = ct(lang);
  const prev = CHANAKYA.find((x) => x.n === c.n - 1);
  const next = CHANAKYA.find((x) => x.n === c.n + 1);
  return (
    <div className="cn" data-lang={lang}>
      <section className="cn-band">
        <img src="/img/chanakya/chanakya-900.webp" alt="" width={900} height={506} className="cn-band-img" />
        <div className="cn-band-shade" aria-hidden="true" />
        <div className="cn-band-in">
          <p className="crumbs cn-crumbs"><Link href={`/${lang}/chanakya`}>{s.title}</Link> / {s.chapter(c.n)}</p>
          <h1>{s.title} <span>· {s.chapter(c.n)}</span></h1>
          {c.verses.length > 0 && <p className="cn-sub">{s.verses(c.verses.length)}</p>}
        </div>
      </section>
      <div className="wrap cn-body">
        {c.verses.length ? <ChanakyaReader lang={lang} chapter={c.n} verses={c.verses} /> : <p className="cn-soon">{s.soonText}</p>}
        <nav className="cn-pager">
          {prev ? <Link href={`/${lang}/chanakya/${prev.n}`}>← {s.prev}</Link> : <span />}
          <Link href={`/${lang}/chanakya`}>{s.all}</Link>
          {next ? <Link href={`/${lang}/chanakya/${next.n}`}>{s.next} →</Link> : <span />}
        </nav>
        <p className="cn-src">{s.source}</p>
      </div>
    </div>
  );
}
