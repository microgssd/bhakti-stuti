import type { Metadata } from "next";
import { isLang, type Lang } from "@/lib/i18n";
import { pt } from "@/lib/i18n-path";
import { DEITIES, PATH_TEXTS, pathHref } from "@/lib/path-texts";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import PathHub from "@/components/path/PathHub";

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/path"][lang];
  return pageMeta(lang, "/path", { title: c.title, description: c.desc, image: c.image });
}

export default function PathHubPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = pt(lang);
  return (
    <div className="wrap" style={{ paddingBottom: 56 }}>
      <header className="page-top">
        <span className="label">★ {PATH_TEXTS.length} · {s.chalisa} · {s.aarti} · {s.stotra}</span>
        <h1>{s.title}</h1>
        <p>{s.sub}</p>
      </header>
      <PathHub
        lang={lang}
        allLabel={s.all}
        deities={DEITIES.map((d) => ({ id: d.id, name: d.name[lang] }))}
        groups={[
          { kind: "chalisa", title: s.chalisa, icon: "book" },
          { kind: "aarti", title: s.aarti, icon: "diya" },
          { kind: "stotra", title: s.stotra, icon: "lotus" },
        ]}
        items={PATH_TEXTS.map((t) => ({
          id: t.id, href: pathHref(t), kind: t.kind, deity: t.deity, title: t.title[lang], video: !!t.youtube || t.id === "hanuman-chalisa",
          sub: [t.by?.[lang], t.href ? s.withMeaning : `${t.lines.toLocaleString(lang === "en" ? "en-IN" : `${lang}-IN`)} ${s.lines}`].filter(Boolean).join(" · "),
        }))}
      />
    </div>
  );
}
