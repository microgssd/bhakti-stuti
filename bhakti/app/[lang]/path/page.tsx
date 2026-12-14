import type { Metadata } from "next";
import { isLang, type Lang } from "@/lib/i18n";
import { pt } from "@/lib/i18n-path";
import { DEITIES, PATH_TEXTS, pathHref } from "@/lib/path-texts";
import PathHub from "@/components/path/PathHub";

export const metadata: Metadata = {
  title: "Chalisa, aarti & stotra — Shiv, Durga, Krishna, Ganesh, Ram, Lakshmi, Hanuman",
  description: "Hanuman, Shiv, Durga, Krishna, Ganesh, Ram and Lakshmi Chalisa, Bajrang Baan, and the aartis Om Jai Jagdish Hare, Jai Ambe Gauri, Om Jai Shiv Omkara and more — in Devanagari, Bengali script and English letters, with the bhajan to play while you read.",
};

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
